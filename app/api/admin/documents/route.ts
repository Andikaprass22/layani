import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { getAdminDocuments } from "@/lib/dal/documents";
import { prisma } from "@/lib/prisma";
import { documentCreateSchema } from "@/lib/validators/document";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const statusFilter = req.nextUrl.searchParams.get("status");
  const categoryId = req.nextUrl.searchParams.get("categoryId");
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

  const docs = await getAdminDocuments();
  const filtered = docs.filter((doc) => {
    if (statusFilter && doc.verificationStatus !== statusFilter) return false;
    if (categoryId && doc.categoryId !== categoryId) return false;
    if (q && !doc.title.toLowerCase().includes(q)) return false;
    return true;
  });

  return NextResponse.json({ documents: filtered }, { status: 200 });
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

  const parsed = documentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data dokumen tidak valid." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const created = await prisma.document.create({
    data: {
      categoryId: data.categoryId,
      institutionId: data.institutionId || null,
      createdById: session.user.id,
      title: data.title,
      sourceType: data.sourceType,
      sourceUrl: data.sourceUrl || null,
      fileKey: data.fileKey || null,
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null,
      mimeType: data.mimeType || null,
      publicationDate: data.publicationDate ?? null,
      effectiveDate: data.effectiveDate ?? null,
      checkedAt: data.checkedAt,
      verificationStatus: "DRAFT",
      processingStatus: "PENDING",
      notes: data.notes || null,
    },
  });

  revalidateTag("admin:documents", "max");
  revalidateTag("admin:stats", "max");
  console.log("[api/admin/documents] Created draft document:", created.id);

  return NextResponse.json({ document: created }, { status: 201 });
}
