import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getActiveInstitutions(categorySlug?: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("institutions");
  console.log("[dal] Fetching active institutions:", categorySlug ?? "all");
  return prisma.institution.findMany({
    where: {
      status: "ACTIVE",
      ...(categorySlug ? { category: { slug: categorySlug, isActive: true } } : {}),
    },
    orderBy: [{ name: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function getAllInstitutionsAdmin() {
  "use cache";
  cacheLife("minutes");
  cacheTag("institutions", "admin:directory");
  console.log("[dal] Fetching all institutions for admin");
  return prisma.institution.findMany({
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      _count: { select: { documents: true, serviceTopics: true } },
    },
  });
}
