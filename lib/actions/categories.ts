"use server";

import { updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import {
  categoryCreateSchema,
  categoryUpdateSchema,
} from "@/lib/validators/category";

function invalidateCategoryTags(slugs: string[]) {
  updateTag("categories");
  updateTag("admin:categories");
  updateTag("service-topics");
  updateTag("admin:service-topics");
  updateTag("institutions");
  updateTag("suggested-questions");
  updateTag("documents:public");
  for (const slug of slugs) {
    if (slug) {
      updateTag(`category:${slug}`);
    }
  }
}

export async function createCategoryAction(input: unknown) {
  await requireAdminSession();
  const parsed = categoryCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid.",
    };
  }

  const data = parsed.data;
  const duplicate = await prisma.category.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (duplicate) {
    return {
      ok: false as const,
      error: "Slug kategori sudah digunakan. Gunakan slug lain.",
    };
  }

  const created = await prisma.category.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      icon: data.icon,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    },
  });

  invalidateCategoryTags([created.slug]);
  console.log("[actions/categories] Created category:", created.id, created.slug);

  return { ok: true as const, category: created };
}

export async function updateCategoryAction(input: unknown) {
  await requireAdminSession();
  const parsed = categoryUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data pembaruan kategori tidak valid.",
    };
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });
  if (!existing) {
    return { ok: false as const, error: "Kategori tidak ditemukan." };
  }

  if (data.slug && data.slug !== existing.slug) {
    const slugOwner = await prisma.category.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (slugOwner) {
      return {
        ok: false as const,
        error: "Slug kategori sudah digunakan oleh kategori lain.",
      };
    }
  }

  const updated = await prisma.category.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.icon !== undefined && { icon: data.icon }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });

  invalidateCategoryTags([existing.slug, updated.slug]);
  console.log("[actions/categories] Updated category:", updated.id, updated.slug);

  return { ok: true as const, category: updated };
}

export async function deleteCategoryAction(id: string) {
  await requireAdminSession();
  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false as const, error: "ID kategori tidak valid." };
  }

  const existing = await prisma.category.findUnique({
    where: { id: trimmedId },
    include: {
      _count: {
        select: {
          serviceTopics: true,
          institutions: true,
          documents: true,
        },
      },
    },
  });

  if (!existing) {
    return { ok: false as const, error: "Kategori tidak ditemukan." };
  }

  const totalRefs =
    existing._count.serviceTopics +
    existing._count.institutions +
    existing._count.documents;

  if (totalRefs > 0) {
    console.log("[actions/categories] Blocked delete due to references:", trimmedId);
    return {
      ok: false as const,
      error: `Kategori tidak dapat dihapus karena masih dirujuk oleh ${existing._count.serviceTopics} topik layanan, ${existing._count.institutions} instansi, dan ${existing._count.documents} dokumen. Pindahkan atau hapus relasi terlebih dahulu.`,
    };
  }

  await prisma.category.delete({ where: { id: trimmedId } });

  invalidateCategoryTags([existing.slug]);
  console.log("[actions/categories] Deleted category:", trimmedId, existing.slug);

  return { ok: true as const };
}
