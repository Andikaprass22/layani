import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAllInstitutionsAdmin } from "@/lib/dal/directory";
import { prisma } from "@/lib/prisma";
import {
  institutionCreateSchema,
  institutionUpdateSchema,
} from "@/lib/validators/directory";

function revalidateDirectoryTags(slugs: Array<string | null | undefined>) {
  revalidateTag("institutions", "max");
  revalidateTag("admin:directory", "max");
  revalidateTag("categories", "max");
  revalidateTag("service-topics", "max");
  revalidateTag("admin:service-topics", "max");
  revalidateTag("documents:public", "max");
  revalidateTag("admin:documents", "max");
  for (const slug of slugs) {
    if (slug) {
      revalidateTag(`category:${slug}`, "max");
    }
  }
}

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categoryId = req.nextUrl.searchParams.get("categoryId")?.trim();
  const statusFilter = req.nextUrl.searchParams.get("status")?.trim();
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

  const institutions = await getAllInstitutionsAdmin();
  const filtered = institutions.filter((inst) => {
    if (categoryId && inst.categoryId !== categoryId) return false;
    if (statusFilter && inst.status !== statusFilter) return false;
    if (
      q &&
      !inst.name.toLowerCase().includes(q) &&
      !inst.description.toLowerCase().includes(q) &&
      !(inst.address ?? "").toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  console.log("[api/admin/directory] Returned institutions:", filtered.length);
  return NextResponse.json({ institutions: filtered }, { status: 200 });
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

  const parsed = institutionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data instansi tidak valid." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true, slug: true },
  });
  if (!category) {
    return NextResponse.json(
      { error: "Kategori layanan tidak ditemukan." },
      { status: 404 },
    );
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

  revalidateDirectoryTags([category.slug]);
  console.log("[api/admin/directory] Created institution:", created.id);
  return NextResponse.json({ institution: created }, { status: 201 });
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

  const parsed = institutionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 },
    );
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.institution.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Instansi tidak ditemukan." },
      { status: 404 },
    );
  }

  if (data.categoryId && data.categoryId !== existing.categoryId) {
    const nextCategory = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });
    if (!nextCategory) {
      return NextResponse.json(
        { error: "Kategori tujuan tidak ditemukan." },
        { status: 404 },
      );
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

  revalidateDirectoryTags([existing.category.slug, updated.category.slug]);
  console.log("[api/admin/directory] Updated institution:", updated.id);
  return NextResponse.json({ institution: updated }, { status: 200 });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "Parameter id wajib diisi." },
      { status: 400 },
    );
  }

  const existing = await prisma.institution.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Instansi tidak ditemukan." },
      { status: 404 },
    );
  }

  await prisma.institution.delete({ where: { id } });
  revalidateDirectoryTags([existing.category.slug]);
  console.log("[api/admin/directory] Deleted institution:", id);
  return NextResponse.json({ ok: true }, { status: 200 });
}
