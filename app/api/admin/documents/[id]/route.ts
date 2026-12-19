import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAdminDocumentById } from "@/lib/dal/documents";
import { prisma } from "@/lib/prisma";
import { utapi } from "@/lib/uploadthing";
import { documentUpdateSchema } from "@/lib/validators/document";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const doc = await getAdminDocumentById(id);
  if (!doc) {
    return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ document: doc }, { status: 200 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.document.findUnique({
    where: { id },
    include: {
      category: { select: { slug: true } },
      _count: { select: { chunks: true } },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = documentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (
    data.verificationStatus === "ACTIVE" &&
    (existing.processingStatus !== "COMPLETED" || existing._count.chunks === 0)
  ) {
    return NextResponse.json(
      {
        error:
          "Dokumen hanya dapat diaktifkan setelah pemrosesan teks dan pengindeksan potongan berhasil selesai.",
      },
      { status: 400 },
    );
  }

  const updated = await prisma.document.update({
    where: { id },
    data: {
      ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      ...(data.institutionId !== undefined && {
        institutionId: data.institutionId || null,
      }),
      ...(data.title !== undefined && { title: data.title }),
      ...(data.sourceUrl !== undefined && { sourceUrl: data.sourceUrl || null }),
      ...(data.publicationDate !== undefined && {
        publicationDate: data.publicationDate ?? null,
      }),
      ...(data.effectiveDate !== undefined && {
        effectiveDate: data.effectiveDate ?? null,
      }),
      ...(data.checkedAt !== undefined && { checkedAt: data.checkedAt }),
      ...(data.verificationStatus !== undefined && {
        verificationStatus: data.verificationStatus,
      }),
      ...(data.notes !== undefined && { notes: data.notes || null }),
    },
    include: { category: { select: { slug: true } } },
  });

  revalidateTag("admin:documents", "max");
  revalidateTag("admin:stats", "max");
  revalidateTag("documents:public", "max");
  revalidateTag(`document:${id}`, "max");
  revalidateTag(`category:${existing.category.slug}`, "max");
  revalidateTag(`category:${updated.category.slug}`, "max");
  console.log("[api/admin/documents] Updated document:", id);

  return NextResponse.json({ document: updated }, { status: 200 });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.document.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  }

  if (existing.fileKey) {
    try {
      await utapi.deleteFiles(existing.fileKey);
      console.log("[api/admin/documents] Deleted UploadThing file:", existing.fileKey);
    } catch (err) {
      console.error("[api/admin/documents] Failed UploadThing cleanup:", err);
    }
  }

  await prisma.document.delete({ where: { id } });

  revalidateTag("admin:documents", "max");
  revalidateTag("admin:stats", "max");
  revalidateTag("documents:public", "max");
  revalidateTag(`document:${id}`, "max");
  revalidateTag(`category:${existing.category.slug}`, "max");
  console.log("[api/admin/documents] Deleted document:", id);

  return NextResponse.json({ ok: true }, { status: 200 });
}
