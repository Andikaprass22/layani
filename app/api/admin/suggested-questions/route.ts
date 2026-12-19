import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAllSuggestedQuestionsAdmin } from "@/lib/dal/questions";
import { prisma } from "@/lib/prisma";
import {
  suggestedQuestionCreateSchema,
  suggestedQuestionUpdateSchema,
} from "@/lib/validators/question";

function revalidateQuestionTags(slugs: Array<string | null | undefined>) {
  revalidateTag("suggested-questions", "max");
  revalidateTag("admin:questions", "max");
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

  const questions = await getAllSuggestedQuestionsAdmin();
  console.log("[api/admin/suggested-questions] Returned questions:", questions.length);
  return NextResponse.json({ suggestedQuestions: questions }, { status: 200 });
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

  const parsed = suggestedQuestionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pertanyaan tidak valid." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  let categorySlug: string | null = null;
  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true, slug: true },
    });
    if (!category) {
      return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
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

  revalidateQuestionTags([categorySlug]);
  console.log("[api/admin/suggested-questions] Created question:", created.id);
  return NextResponse.json({ suggestedQuestion: created }, { status: 201 });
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

  const parsed = suggestedQuestionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 },
    );
  }

  const { id, ...data } = parsed.data;
  const existing = await prisma.suggestedQuestion.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Pertanyaan populer tidak ditemukan." },
      { status: 404 },
    );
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

  revalidateQuestionTags([existing.category?.slug, updated.category?.slug]);
  console.log("[api/admin/suggested-questions] Updated question:", updated.id);
  return NextResponse.json({ suggestedQuestion: updated }, { status: 200 });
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

  const existing = await prisma.suggestedQuestion.findUnique({
    where: { id },
    include: { category: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Pertanyaan populer tidak ditemukan." },
      { status: 404 },
    );
  }

  await prisma.suggestedQuestion.delete({ where: { id } });
  revalidateQuestionTags([existing.category?.slug]);
  console.log("[api/admin/suggested-questions] Deleted question:", id);
  return NextResponse.json({ ok: true }, { status: 200 });
}
