"use server";

import { updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import {
  suggestedQuestionCreateSchema,
  suggestedQuestionUpdateSchema,
} from "@/lib/validators/question";

function invalidateQuestionTags(slugs: Array<string | null | undefined>) {
  updateTag("suggested-questions");
  updateTag("admin:questions");
  for (const slug of slugs) {
    if (slug) {
      updateTag(`category:${slug}`);
    }
  }
}

export async function createSuggestedQuestionAction(input: unknown) {
  await requireAdminSession();
  const parsed = suggestedQuestionCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data pertanyaan populer tidak valid.",
    };
  }

  const data = parsed.data;
  let categorySlug: string | null = null;
  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true, slug: true },
    });
    if (!category) {
      return { ok: false as const, error: "Kategori tidak ditemukan." };
    }
    categorySlug = category.slug;
  }

  const created = await prisma.suggestedQuestion.create({
    data: {
      categoryId: data.categoryId || null,
      question: data.question,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    },
  });

  invalidateQuestionTags([categorySlug]);
  console.log("[actions/suggested-questions] Created question:", created.id);

  return { ok: true as const, suggestedQuestion: created };
}

export async function updateSuggestedQuestionAction(input: unknown) {
  await requireAdminSession();
  const parsed = suggestedQuestionUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error:
        parsed.error.issues[0]?.message ?? "Data pembaruan pertanyaan tidak valid.",
    };
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.suggestedQuestion.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return { ok: false as const, error: "Pertanyaan populer tidak ditemukan." };
  }

  const updated = await prisma.suggestedQuestion.update({
    where: { id },
    data: {
      ...(data.categoryId !== undefined && { categoryId: data.categoryId || null }),
      ...(data.question !== undefined && { question: data.question }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
    include: { category: { select: { slug: true } } },
  });

  invalidateQuestionTags([existing.category?.slug, updated.category?.slug]);
  console.log("[actions/suggested-questions] Updated question:", updated.id);

  return { ok: true as const, suggestedQuestion: updated };
}

export async function deleteSuggestedQuestionAction(id: string) {
  await requireAdminSession();
  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false as const, error: "ID pertanyaan tidak valid." };
  }

  const existing = await prisma.suggestedQuestion.findUnique({
    where: { id: trimmedId },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return { ok: false as const, error: "Pertanyaan populer tidak ditemukan." };
  }

  await prisma.suggestedQuestion.delete({ where: { id: trimmedId } });

  invalidateQuestionTags([existing.category?.slug]);
  console.log("[actions/suggested-questions] Deleted question:", trimmedId);

  return { ok: true as const };
}
