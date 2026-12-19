import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export type RetrievedChunk = {
  chunkId: string;
  documentId: string;
  title: string;
  categorySlug: string;
  institutionName: string | null;
  publicationDate: string | null;
  checkedAt: string;
  pageNumber: number | null;
  sourceUrl: string | null;
  fileUrl: string | null;
  verificationStatus: string;
  content: string;
  similarity: number;
};

type RawRetrievedRow = {
  chunk_id: string;
  document_id: string;
  title: string;
  category_slug: string;
  institution_name: string | null;
  publication_date: Date | null;
  checked_at: Date;
  page_number: number | null;
  source_url: string | null;
  file_url: string | null;
  verification_status: string;
  content: string;
  similarity: number;
};

export const MIN_SIMILARITY_THRESHOLD = 0.45;

export async function retrieveRelevantChunks(params: {
  embedding: number[];
  categorySlug?: string | null;
  limit?: number;
}): Promise<RetrievedChunk[]> {
  const limit = params.limit ?? 6;
  const vectorLiteral = `[${params.embedding.join(",")}]`;
  const categoryFilter = params.categorySlug
    ? Prisma.sql`AND c."slug" = ${params.categorySlug}`
    : Prisma.empty;

  console.log("[ai/retrieval] Querying pgvector active chunks", {
    categorySlug: params.categorySlug ?? "all",
    limit,
  });

  const rows = await prisma.$queryRaw<RawRetrievedRow[]>`
    SELECT
      dc."id" AS chunk_id,
      d."id" AS document_id,
      d."title" AS title,
      c."slug" AS category_slug,
      i."name" AS institution_name,
      d."publicationDate" AS publication_date,
      d."checkedAt" AS checked_at,
      dc."pageNumber" AS page_number,
      d."sourceUrl" AS source_url,
      d."fileUrl" AS file_url,
      d."verificationStatus"::text AS verification_status,
      dc."content" AS content,
      1 - (dc."embedding" <=> ${vectorLiteral}::vector) AS similarity
    FROM "DocumentChunk" dc
    INNER JOIN "Document" d ON d."id" = dc."documentId"
    INNER JOIN "Category" c ON c."id" = d."categoryId"
    LEFT JOIN "Institution" i ON i."id" = d."institutionId"
    WHERE d."verificationStatus" = 'ACTIVE'
      AND d."processingStatus" = 'COMPLETED'
      AND dc."embedding" IS NOT NULL
      ${categoryFilter}
    ORDER BY dc."embedding" <=> ${vectorLiteral}::vector ASC
    LIMIT ${limit}
  `;

  return rows.map((row) => ({
    chunkId: row.chunk_id,
    documentId: row.document_id,
    title: row.title,
    categorySlug: row.category_slug,
    institutionName: row.institution_name,
    publicationDate: row.publication_date
      ? row.publication_date.toISOString()
      : null,
    checkedAt: row.checked_at.toISOString(),
    pageNumber: row.page_number,
    sourceUrl: row.source_url,
    fileUrl: row.file_url,
    verificationStatus: row.verification_status,
    content: row.content,
    similarity: Number(row.similarity),
  }));
}

export function evaluateEvidenceSufficiency(
  chunks: RetrievedChunk[],
  threshold = MIN_SIMILARITY_THRESHOLD,
): { sufficient: boolean; qualifiedChunks: RetrievedChunk[] } {
  const qualifiedChunks = chunks.filter(
    (chunk) =>
      chunk.verificationStatus === "ACTIVE" &&
      Number.isFinite(chunk.similarity) &&
      chunk.similarity >= threshold,
  );

  return {
    sufficient: qualifiedChunks.length > 0,
    qualifiedChunks,
  };
}
