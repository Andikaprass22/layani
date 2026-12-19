import { NextRequest, NextResponse } from "next/server";
import { assistantRequestSchema } from "@/lib/validators/assistant";
import { checkRateLimit } from "@/lib/rate-limit";
import { runRagPipeline } from "@/lib/ai/rag";
import { requireGeminiApiKey } from "@/lib/env";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  const ip = getClientIp(req);
  const rate = checkRateLimit(`assistant:${ip}`, 20, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak permintaan dalam waktu singkat. Silakan tunggu sebentar sebelum bertanya kembali.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan JSON tidak valid." },
      { status: 400 },
    );
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Pertanyaan tidak valid. Pastikan panjangnya antara 3 hingga 1000 karakter.",
      },
      { status: 400 },
    );
  }

  try {
    requireGeminiApiKey();
  } catch {
    return NextResponse.json(
      {
        error:
          "Layanan AI belum dikonfigurasi pada server. Silakan hubungi administrator untuk mengisi GEMINI_API_KEY.",
      },
      { status: 503 },
    );
  }

  try {
    const result = await runRagPipeline({
      question: parsed.data.question,
      categorySlug: parsed.data.categorySlug,
      history: parsed.data.history,
      signal: req.signal,
    });

    console.log("[api/assistant] Completed request:", {
      status: result.status,
      detectedCategory: result.detectedCategory,
      sourceCount: result.sources.length,
      durationMs: Date.now() - startedAt,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (req.signal.aborted) {
      console.log("[api/assistant] Request aborted by client");
      return NextResponse.json(
        { error: "Permintaan dihentikan oleh pengguna." },
        { status: 499 },
      );
    }
    console.error("[api/assistant] Pipeline failure:", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      {
        error:
          "Terjadi kendala saat memproses pertanyaan Anda. Silakan coba lagi beberapa saat lagi.",
      },
      { status: 500 },
    );
  }
}
