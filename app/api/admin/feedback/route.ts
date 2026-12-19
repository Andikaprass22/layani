import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAdminFeedback } from "@/lib/dal/admin";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const feedbackType = req.nextUrl.searchParams.get("feedbackType")?.trim();
  const feedbackList = await getAdminFeedback();
  const filtered = feedbackType
    ? feedbackList.filter((item) => item.feedbackType === feedbackType)
    : feedbackList;

  console.log("[api/admin/feedback] Returned feedback entries:", filtered.length);
  return NextResponse.json({ feedback: filtered }, { status: 200 });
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

  const existing = await prisma.feedback.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Umpan balik tidak ditemukan." },
      { status: 404 },
    );
  }

  await prisma.feedback.delete({ where: { id } });

  revalidateTag("admin:feedback", "max");
  revalidateTag("admin:stats", "max");
  console.log("[api/admin/feedback] Deleted feedback:", id);

  return NextResponse.json({ ok: true }, { status: 200 });
}
