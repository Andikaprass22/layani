"use server";

import { updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { utapi } from "@/lib/uploadthing";
import {
  documentCreateSchema,
  documentUpdateSchema,
} from "@/lib/validators/document";

export async function createDocumentAction(input: unknown) {
  const session = await requireAdminSession();
  const parsed = documentCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data dokumen tidak valid.",
    };
  }

  const data = parsed.data;
  const created = await prisma.document.create({
    data: {
      categoryId: data.categoryId,
      institutionId: data.institutionId || null,
      createdById: session.user.id,
      title: data.title,
      sourceType: data.sourceType,
      sourceUrl: data.sourceUrl || null,
      fileKey: data.fileKey || null,
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null,
      mimeType: data.mimeType || null,
      publicationDate: data.publicationDate ?? null,
      effectiveDate: data.effectiveDate ?? null,
      checkedAt: data.checkedAt,
      verificationStatus: "DRAFT",
      processingStatus: "PENDING",
      notes: data.notes || null,
    },
  });

  updateTag("admin:documents");
  updateTag("admin:stats");
  console.log("[actions/documents] Created draft document:", created.id);

  return { ok: true as const, id: created.id };
}

export async function updateDocumentAction(id: string, input: unknown) {
  await requireAdminSession();
  const existing = await prisma.document.findUnique({
    where: { id },
    include: {
      category: { select: { slug: true } },
      _count: { select: { chunks: true } },
    },
  });

  if (!existing) {
    return { ok: false as const, error: "Dokumen tidak ditemukan." };
  }

  const parsed = documentUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid.",
    };
  }

  const data = parsed.data;
  if (
    data.verificationStatus === "ACTIVE" &&
    (existing.processingStatus !== "COMPLETED" || existing._count.chunks === 0)
  ) {
    return {
      ok: false as const,
      error:
        "Dokumen harus selesai diproses dan memiliki potongan teks terindeks sebelum diaktifkan.",
    };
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

  updateTag("admin:documents");
  updateTag("admin:stats");
  updateTag("documents:public");
  updateTag(`document:${id}`);
  updateTag(`category:${existing.category.slug}`);
  updateTag(`category:${updated.category.slug}`);
  console.log("[actions/documents] Updated document:", id);

  return { ok: true as const };
}

export async function deleteDocumentAction(id: string) {
  await requireAdminSession();
  const existing = await prisma.document.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });

  if (!existing) {
    return { ok: false as const, error: "Dokumen tidak ditemukan." };
  }

  if (existing.fileKey) {
    try {
      await utapi.deleteFiles(existing.fileKey);
      console.log("[actions/documents] Deleted UploadThing file:", existing.fileKey);
    } catch (err) {
      console.error("[actions/documents] UploadThing delete failed:", err);
    }
  }

  await prisma.document.delete({ where: { id } });

  updateTag("admin:documents");
  updateTag("admin:stats");
  updateTag("documents:public");
  updateTag(`document:${id}`);
  updateTag(`category:${existing.category.slug}`);
  console.log("[actions/documents] Deleted document:", id);

  return { ok: true as const };
}
