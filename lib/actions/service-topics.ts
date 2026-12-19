"use server";

import { updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import {
  serviceTopicCreateSchema,
  serviceTopicUpdateSchema,
} from "@/lib/validators/category";

function invalidateServiceTopicTags(slugs: string[]) {
  updateTag("service-topics");
  updateTag("admin:service-topics");
  updateTag("categories");
  updateTag("admin:categories");
  for (const slug of slugs) {
    if (slug) {
      updateTag(`category:${slug}`);
    }
  }
}

export async function createServiceTopicAction(input: unknown) {
  await requireAdminSession();
  const parsed = serviceTopicCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data topik layanan tidak valid.",
    };
  }

  const data = parsed.data;
  const [category, duplicate] = await Promise.all([
    prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true, slug: true },
    }),
    prisma.serviceTopic.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    }),
  ]);

  if (!category) {
    return { ok: false as const, error: "Kategori induk tidak ditemukan." };
  }
  if (duplicate) {
    return {
      ok: false as const,
      error: "Slug topik layanan sudah digunakan. Gunakan slug lain.",
    };
  }

  const created = await prisma.serviceTopic.create({
    data: {
      categoryId: data.categoryId,
      institutionId: data.institutionId || null,
      name: data.name,
      slug: data.slug,
      description: data.description,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    },
  });

  invalidateServiceTopicTags([category.slug]);
  console.log("[actions/service-topics] Created topic:", created.id, created.slug);

  return { ok: true as const, topic: created };
}

export async function updateServiceTopicAction(input: unknown) {
  await requireAdminSession();
  const parsed = serviceTopicUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data pembaruan topik tidak valid.",
    };
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.serviceTopic.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return { ok: false as const, error: "Topik layanan tidak ditemukan." };
  }

  if (data.slug && data.slug !== existing.slug) {
    const slugOwner = await prisma.serviceTopic.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (slugOwner) {
      return {
        ok: false as const,
        error: "Slug topik layanan sudah digunakan oleh topik lain.",
      };
    }
  }

  const updated = await prisma.serviceTopic.update({
    where: { id },
    data: {
      ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      ...(data.institutionId !== undefined && {
        institutionId: data.institutionId || null,
      }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
    include: { category: { select: { slug: true } } },
  });

  invalidateServiceTopicTags([existing.category.slug, updated.category.slug]);
  console.log("[actions/service-topics] Updated topic:", updated.id, updated.slug);

  return { ok: true as const, topic: updated };
}

export async function deleteServiceTopicAction(id: string) {
  await requireAdminSession();
  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false as const, error: "ID topik tidak valid." };
  }

  const existing = await prisma.serviceTopic.findUnique({
    where: { id: trimmedId },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return { ok: false as const, error: "Topik layanan tidak ditemukan." };
  }

  await prisma.serviceTopic.delete({ where: { id: trimmedId } });

  invalidateServiceTopicTags([existing.category.slug]);
  console.log("[actions/service-topics] Deleted topic:", trimmedId);

  return { ok: true as const };
}
