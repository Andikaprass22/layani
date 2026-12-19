"use server";

import { updateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import {
  institutionCreateSchema,
  institutionUpdateSchema,
} from "@/lib/validators/directory";

function invalidateDirectoryTags(slugs: Array<string | null | undefined>) {
  updateTag("institutions");
  updateTag("admin:directory");
  updateTag("categories");
  updateTag("service-topics");
  updateTag("admin:service-topics");
  updateTag("documents:public");
  updateTag("admin:documents");
  for (const slug of slugs) {
    if (slug) {
      updateTag(`category:${slug}`);
    }
  }
}

export async function createInstitutionAction(input: unknown) {
  await requireAdminSession();
  const parsed = institutionCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data instansi tidak valid.",
    };
  }

  const data = parsed.data;
  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true, slug: true },
  });
  if (!category) {
    return { ok: false as const, error: "Kategori layanan tidak ditemukan." };
  }

  const created = await prisma.institution.create({
    data: {
      categoryId: data.categoryId,
      name: data.name,
      description: data.description,
      website: data.website || null,
      address: data.address || null,
      phone: data.phone || null,
      email: data.email || null,
      sourceUrl: data.sourceUrl,
      lastCheckedAt: data.lastCheckedAt,
      status: data.status,
    },
  });

  invalidateDirectoryTags([category.slug]);
  console.log("[actions/directory] Created institution:", created.id);

  return { ok: true as const, institution: created };
}

export async function updateInstitutionAction(input: unknown) {
  await requireAdminSession();
  const parsed = institutionUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Data pembaruan instansi tidak valid.",
    };
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.institution.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return { ok: false as const, error: "Instansi tidak ditemukan." };
  }

  if (data.categoryId && data.categoryId !== existing.categoryId) {
    const nextCategory = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });
    if (!nextCategory) {
      return { ok: false as const, error: "Kategori tujuan tidak ditemukan." };
    }
  }

  const updated = await prisma.institution.update({
    where: { id },
    data: {
      ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.website !== undefined && { website: data.website || null }),
      ...(data.address !== undefined && { address: data.address || null }),
      ...(data.phone !== undefined && { phone: data.phone || null }),
      ...(data.email !== undefined && { email: data.email || null }),
      ...(data.sourceUrl !== undefined && { sourceUrl: data.sourceUrl }),
      ...(data.lastCheckedAt !== undefined && {
        lastCheckedAt: data.lastCheckedAt,
      }),
      ...(data.status !== undefined && { status: data.status }),
    },
    include: { category: { select: { slug: true } } },
  });

  invalidateDirectoryTags([existing.category.slug, updated.category.slug]);
  console.log("[actions/directory] Updated institution:", updated.id);

  return { ok: true as const, institution: updated };
}

export async function deleteInstitutionAction(id: string) {
  await requireAdminSession();
  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false as const, error: "ID instansi tidak valid." };
  }

  const existing = await prisma.institution.findUnique({
    where: { id: trimmedId },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return { ok: false as const, error: "Instansi tidak ditemukan." };
  }

  await prisma.institution.delete({ where: { id: trimmedId } });

  invalidateDirectoryTags([existing.category.slug]);
  console.log("[actions/directory] Deleted institution:", trimmedId);

  return { ok: true as const };
}
