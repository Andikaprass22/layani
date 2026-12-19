import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAllServiceTopicsAdmin } from "@/lib/dal/categories";
import { prisma } from "@/lib/prisma";
import {
  serviceTopicCreateSchema,
  serviceTopicUpdateSchema,
} from "@/lib/validators/category";

function revalidateServiceTopicTags(slugs: string[]) {
  revalidateTag("service-topics", "max");
  revalidateTag("admin:service-topics", "max");
  revalidateTag("categories", "max");
  revalidateTag("admin:categories", "max");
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

  const topics = await getAllServiceTopicsAdmin();
  console.log("[api/admin/service-topics] Returned topics:", topics.length);
  return NextResponse.json({ serviceTopics: topics }, { status: 200 });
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

  const parsed = serviceTopicCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data topik layanan tidak valid." },
      { status: 400 },
    );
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
    return NextResponse.json({ error: "Kategori induk tidak ditemukan." }, { status: 404 });
  }
  if (duplicate) {
    return NextResponse.json(
      { error: "Slug topik layanan sudah digunakan." },
      { status: 409 },
    );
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

  revalidateServiceTopicTags([category.slug]);
  console.log("[api/admin/service-topics] Created topic:", created.id);
  return NextResponse.json({ serviceTopic: created }, { status: 201 });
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

  const parsed = serviceTopicUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan topik tidak valid." },
      { status: 400 },
    );
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.serviceTopic.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Topik layanan tidak ditemukan." }, { status: 404 });
  }

  if (data.slug && data.slug !== existing.slug) {
    const slugOwner = await prisma.serviceTopic.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (slugOwner) {
      return NextResponse.json(
        { error: "Slug topik layanan sudah digunakan oleh topik lain." },
        { status: 409 },
      );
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

  revalidateServiceTopicTags([existing.category.slug, updated.category.slug]);
  console.log("[api/admin/service-topics] Updated topic:", updated.id);
  return NextResponse.json({ serviceTopic: updated }, { status: 200 });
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

  const existing = await prisma.serviceTopic.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Topik layanan tidak ditemukan." }, { status: 404 });
  }

  await prisma.serviceTopic.delete({ where: { id } });
  revalidateServiceTopicTags([existing.category.slug]);
  console.log("[api/admin/service-topics] Deleted topic:", id);
  return NextResponse.json({ ok: true }, { status: 200 });
}
