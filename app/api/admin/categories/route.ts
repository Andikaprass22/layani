import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAllCategoriesAdmin } from "@/lib/dal/categories";
import { prisma } from "@/lib/prisma";
import {
  categoryCreateSchema,
  categoryUpdateSchema,
} from "@/lib/validators/category";

function revalidateCategoryTags(slugs: string[]) {
  revalidateTag("categories", "max");
  revalidateTag("admin:categories", "max");
  revalidateTag("service-topics", "max");
  revalidateTag("admin:service-topics", "max");
  revalidateTag("institutions", "max");
  revalidateTag("suggested-questions", "max");
  revalidateTag("documents:public", "max");
  for (const slug of slugs) {
    if (slug) {
      revalidateTag(`category:${slug}`, "max");
    }
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await getAllCategoriesAdmin();
  console.log("[api/admin/categories] Returned categories:", categories.length);
  return NextResponse.json({ categories }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = categoryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const duplicate = await prisma.category.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json(
      { error: "Slug kategori sudah digunakan." },
      { status: 409 },
    );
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

  revalidateCategoryTags([created.slug]);
  console.log("[api/admin/categories] Created category:", created.id);
  return NextResponse.json({ category: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = categoryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 },
    );
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
  }

  if (data.slug && data.slug !== existing.slug) {
    const slugOwner = await prisma.category.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (slugOwner) {
      return NextResponse.json(
        { error: "Slug kategori sudah digunakan oleh kategori lain." },
        { status: 409 },
      );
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

  revalidateCategoryTags([existing.slug, updated.slug]);
  console.log("[api/admin/categories] Updated category:", updated.id);
  return NextResponse.json({ category: updated }, { status: 200 });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Parameter id wajib diisi." }, { status: 400 });
  }

  const existing = await prisma.category.findUnique({
    where: { id },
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
    return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
  }

  const totalRefs =
    existing._count.serviceTopics +
    existing._count.institutions +
    existing._count.documents;

  if (totalRefs > 0) {
    return NextResponse.json(
      {
        error: `Kategori tidak dapat dihapus karena masih memiliki ${existing._count.serviceTopics} topik, ${existing._count.institutions} instansi, dan ${existing._count.documents} dokumen terkait.`,
      },
      { status: 409 },
    );
  }

  await prisma.category.delete({ where: { id } });
  revalidateCategoryTags([existing.slug]);
  console.log("[api/admin/categories] Deleted category:", id);
  return NextResponse.json({ ok: true }, { status: 200 });
}
