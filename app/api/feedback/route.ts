import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { feedbackCreateSchema } from "@/lib/validators/feedback";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`feedback:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak pengiriman umpan balik dalam waktu singkat. Silakan coba lagi sebentar lagi.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 },
    );
  }

  const parsed = feedbackCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Data umpan balik tidak valid.",
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  let verifiedDocumentId: string | null = null;
  if (data.documentId) {
    const existingDoc = await prisma.document.findUnique({
      where: { id: data.documentId },
      select: { id: true },
    });
    if (existingDoc) {
      verifiedDocumentId = existingDoc.id;
    }
  }

  const created = await prisma.feedback.create({
    data: {
      documentId: verifiedDocumentId,
      feedbackType: data.feedbackType,
      message: data.message?.trim() ? data.message.trim() : null,
    },
  });

  revalidateTag("admin:feedback", "max");
  revalidateTag("admin:stats", "max");
  console.log("[api/feedback] Recorded anonymous feedback:", {
    id: created.id,
    feedbackType: created.feedbackType,
    hasDocumentId: Boolean(created.documentId),
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
