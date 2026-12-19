import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getActivePublicDocumentsByCategory(categoryId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("documents:public");
  console.log("[dal] Fetching active public documents for category:", categoryId);
  return prisma.document.findMany({
    where: {
      categoryId,
      verificationStatus: "ACTIVE",
    },
    orderBy: { checkedAt: "desc" },
    include: {
      institution: { select: { id: true, name: true, website: true } },
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function getPublicDocumentMeta(id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("documents:public", `document:${id}`);
  console.log("[dal] Fetching public document metadata:", id);
  return prisma.document.findUnique({
    where: { id, verificationStatus: "ACTIVE" },
    select: {
      id: true,
      title: true,
      sourceType: true,
      sourceUrl: true,
      fileUrl: true,
      publicationDate: true,
      effectiveDate: true,
      checkedAt: true,
      verificationStatus: true,
      institution: { select: { id: true, name: true, website: true } },
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function getAdminDocuments() {
  "use cache";
  cacheLife("minutes");
  cacheTag("admin:documents");
  console.log("[dal] Fetching all documents for admin");
  return prisma.document.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      institution: { select: { id: true, name: true } },
      _count: { select: { chunks: true } },
    },
  });
}

export async function getAdminDocumentById(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("admin:documents", `document:${id}`);
  console.log("[dal] Fetching admin document detail:", id);
  return prisma.document.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      institution: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      _count: { select: { chunks: true, feedbacks: true } },
    },
  });
}
