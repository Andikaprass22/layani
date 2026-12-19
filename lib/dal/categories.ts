import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getActiveCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("categories", "service-topics");
  console.log("[dal] Fetching active categories with service topics");
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      serviceTopics: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          institution: {
            select: { id: true, name: true, website: true },
          },
        },
      },
    },
  });
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("categories", `category:${slug}`, "service-topics", "documents:public");
  console.log("[dal] Fetching category by slug:", slug);
  return prisma.category.findUnique({
    where: { slug, isActive: true },
    include: {
      serviceTopics: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          institution: {
            select: { id: true, name: true, website: true, sourceUrl: true },
          },
        },
      },
      documents: {
        where: { verificationStatus: "ACTIVE" },
        orderBy: { checkedAt: "desc" },
        include: {
          institution: {
            select: { id: true, name: true, website: true },
          },
        },
      },
      suggestedQuestions: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });
}

export async function getAllCategoriesAdmin() {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories", "admin:categories");
  console.log("[dal] Fetching all categories for admin");
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          serviceTopics: true,
          institutions: true,
          documents: true,
          suggestedQuestions: true,
        },
      },
    },
  });
}

export async function getAllServiceTopicsAdmin() {
  "use cache";
  cacheLife("minutes");
  cacheTag("service-topics", "admin:service-topics");
  console.log("[dal] Fetching all service topics for admin");
  return prisma.serviceTopic.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      institution: { select: { id: true, name: true } },
    },
  });
}
