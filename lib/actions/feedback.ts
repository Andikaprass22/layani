"use server";

import { updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";

export async function deleteFeedbackAction(id: string) {
  await requireAdminSession();
  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false as const, error: "ID umpan balik tidak valid." };
  }

  const existing = await prisma.feedback.findUnique({
    where: { id: trimmedId },
    select: { id: true },
  });
  if (!existing) {
    return { ok: false as const, error: "Umpan balik tidak ditemukan." };
  }

  await prisma.feedback.delete({ where: { id: trimmedId } });

  updateTag("admin:feedback");
  updateTag("admin:stats");
  console.log("[actions/feedback] Deleted feedback:", trimmedId);

  return { ok: true as const };
}
