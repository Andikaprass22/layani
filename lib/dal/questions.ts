import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getActiveSuggestedQuestions(categoryId?: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("suggested-questions");
  console.log("[dal] Fetching active suggested questions");
  return prisma.suggestedQuestion.findMany({
    where: {
      isActive: true,
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function getAllSuggestedQuestionsAdmin() {
  "use cache";
  cacheLife("minutes");
  cacheTag("suggested-questions", "admin:questions");
  console.log("[dal] Fetching all suggested questions for admin");
  return prisma.suggestedQuestion.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}
