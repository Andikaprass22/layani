import { prisma } from "@/lib/prisma";
import { generateQueryEmbedding } from "@/lib/ai/gemini";
import { extractFromRemoteUrl, type ExtractionResult } from "./extract";
import { chunkExtractedPages } from "./chunker";

export async function processAndIndexDocument(params: {
  documentId: string;
  overridePages?: ExtractionResult;
}): Promise<{
  chunkCount: number;
  pageCount: number | null;
  categorySlug: string;
}> {
  const doc = await prisma.document.findUnique({
    where: { id: params.documentId },
    include: {
      category: { select: { slug: true } },
      institution: { select: { name: true } },
    },
  });

  if (!doc) {
    throw new Error("Dokumen tidak ditemukan.");
  }

  await prisma.document.update({
    where: { id: doc.id },
    data: {
      processingStatus: "PROCESSING",
      processingError: null,
    },
  });

  console.log("[documents/processor] Starting processing:", {
    documentId: doc.id,
    sourceType: doc.sourceType,
  });

  try {
    let extraction: ExtractionResult;
    if (params.overridePages) {
      extraction = params.overridePages;
    } else if (doc.sourceType === "FILE") {
      if (!doc.fileUrl) {
        throw new Error("URL berkas UploadThing tidak tersedia pada dokumen.");
      }
      extraction = await extractFromRemoteUrl(doc.fileUrl, doc.mimeType);
    } else {
      if (!doc.sourceUrl) {
        throw new Error("URL sumber dokumen tidak tersedia.");
      }
      extraction = await extractFromRemoteUrl(doc.sourceUrl, doc.mimeType);
    }

    const chunks = chunkExtractedPages(extraction.pages);
    if (chunks.length === 0) {
      throw new Error("Tidak ada potongan teks yang dihasilkan dari dokumen.");
    }

    const embeddings: number[][] = [];
    for (const chunk of chunks) {
      const vec = await generateQueryEmbedding(chunk.content);
      embeddings.push(vec);
    }

    await prisma.$transaction(async (tx) => {
      await tx.documentChunk.deleteMany({ where: { documentId: doc.id } });

      for (let i = 0; i < chunks.length; i += 1) {
        const chunk = chunks[i]!;
        const vectorLiteral = `[${embeddings[i]!.join(",")}]`;
        const metadata = {
          title: doc.title,
          categorySlug: doc.category.slug,
          institutionName: doc.institution?.name ?? null,
          publicationDate: doc.publicationDate?.toISOString() ?? null,
          checkedAt: doc.checkedAt.toISOString(),
          sourceUrl: doc.sourceUrl ?? doc.fileUrl ?? null,
        };

        const created = await tx.documentChunk.create({
          data: {
            documentId: doc.id,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            pageNumber: chunk.pageNumber,
            metadata,
          },
        });

        await tx.$executeRaw`
          UPDATE "DocumentChunk"
          SET "embedding" = ${vectorLiteral}::vector
          WHERE "id" = ${created.id}
        `;
      }

      await tx.document.update({
        where: { id: doc.id },
        data: {
          extractedText: extraction.fullText,
          pageCount: extraction.pageCount,
          processingStatus: "COMPLETED",
          processingError: null,
          version: { increment: 1 },
        },
      });
    });

    console.log("[documents/processor] Completed indexing:", {
      documentId: doc.id,
      chunkCount: chunks.length,
    });

    return {
      chunkCount: chunks.length,
      pageCount: extraction.pageCount,
      categorySlug: doc.category.slug,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Terjadi kesalahan saat memproses dokumen.";

    console.error("[documents/processor] Processing failed:", {
      documentId: doc.id,
      message,
    });

    await prisma.document.update({
      where: { id: doc.id },
      data: {
        processingStatus: "FAILED",
        processingError: message,
        verificationStatus:
          doc.verificationStatus === "ACTIVE"
            ? "UNVERIFIED"
            : doc.verificationStatus,
      },
    });

    throw err;
  }
}
