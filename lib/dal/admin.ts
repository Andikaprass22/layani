import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getAdminDashboardStats() {
  "use cache";
  cacheLife("minutes");
  cacheTag("admin:stats");
  console.log("[dal] Computing admin dashboard statistics");

  const [
    totalDocuments,
    activeDocuments,
    pendingReviewDocuments,
    outdatedDocuments,
    indexedChunks,
    feedbackCount,
  ] = await Promise.all([
    prisma.document.count(),
    prisma.document.count({ where: { verificationStatus: "ACTIVE" } }),
    prisma.document.count({
      where: { verificationStatus: { in: ["DRAFT", "UNVERIFIED"] } },
    }),
    prisma.document.count({ where: { verificationStatus: "OUTDATED" } }),
    prisma.documentChunk.count(),
    prisma.feedback.count(),
  ]);

  return {
    totalDocuments,
    activeDocuments,
    pendingReviewDocuments,
    outdatedDocuments,
    indexedChunks,
    feedbackCount,
  };
}

export async function getAdminFeedback() {
  "use cache";
  cacheLife("minutes");
  cacheTag("admin:feedback");
  console.log("[dal] Fetching feedback entries for admin");
  return prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      document: { select: { id: true, title: true } },
    },
  });
}
