import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth-guard";
import { processAndIndexDocument } from "@/lib/documents/processor";
import { requireGeminiApiKey } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    requireGeminiApiKey();
  } catch {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY belum dikonfigurasi pada server untuk membuat embedding vektor.",
      },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const existingDoc = await prisma.document.findUnique({
    where: { id },
    select: { category: { select: { slug: true } } },
  });

  try {
    const result = await processAndIndexDocument({ documentId: id });
    revalidateTag("admin:documents", "max");
    revalidateTag("admin:stats", "max");
    revalidateTag("documents:public", "max");
    revalidateTag(`document:${id}`, "max");
    revalidateTag(`category:${result.categorySlug}`, "max");

    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (err) {
    revalidateTag("admin:documents", "max");
    revalidateTag("admin:stats", "max");
    revalidateTag("documents:public", "max");
    revalidateTag(`document:${id}`, "max");
    if (existingDoc?.category.slug) {
      revalidateTag(`category:${existingDoc.category.slug}`, "max");
    }
    const message =
      err instanceof Error ? err.message : "Pemrosesan dokumen gagal.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
