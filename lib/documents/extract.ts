import { extractText } from "unpdf";
import mammoth from "mammoth";

export type ExtractedPage = {
  pageNumber: number | null;
  text: string;
};

export type ExtractionResult = {
  pages: ExtractedPage[];
  fullText: string;
  pageCount: number | null;
};

function cleanText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripHtmlToText(html: string): string {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ");

  const withBreaks = withoutScripts
    .replace(/<\/(p|div|li|tr|h1|h2|h3|h4|h5|h6|br)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = withBreaks
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  return cleanText(decoded);
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "::" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  if (
    /^10\./.test(lower) ||
    /^127\./.test(lower) ||
    /^192\.168\./.test(lower) ||
    /^169\.254\./.test(lower) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(lower) ||
    /^fc[0-9a-f]{2}:/.test(lower) ||
    /^fd[0-9a-f]{2}:/.test(lower) ||
    /^fe80:/.test(lower) ||
    /^::ffff:(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
      lower,
    )
  ) {
    return true;
  }
  return false;
}

export async function extractFromBuffer(params: {
  buffer: Buffer;
  mimeType: string;
}): Promise<ExtractionResult> {
  const { buffer, mimeType } = params;

  if (mimeType === "application/pdf") {
    console.log("[documents/extract] Extracting PDF with unpdf");
    const { totalPages, text } = await extractText(new Uint8Array(buffer), {
      mergePages: false,
    });

    const pages: ExtractedPage[] = [];
    for (let i = 0; i < text.length; i += 1) {
      const cleaned = cleanText(text[i] ?? "");
      if (cleaned.length > 0) {
        pages.push({ pageNumber: i + 1, text: cleaned });
      }
    }

    const fullText = pages.map((p) => p.text).join("\n\n").trim();
    const nonSpaceLength = fullText.replace(/\s+/g, "").length;
    if (nonSpaceLength < 30) {
      throw new Error(
        "Ekstraksi teks PDF gagal: tidak ditemukan teks yang dapat dibaca (kemungkinan PDF hasil pindaian/gambar). Unggah PDF berbasis teks.",
      );
    }

    return {
      pages,
      fullText,
      pageCount: totalPages || pages.length,
    };
  }

  if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    console.log("[documents/extract] Extracting DOCX with mammoth");
    const result = await mammoth.extractRawText({ buffer });
    const cleaned = cleanText(result.value ?? "");
    if (cleaned.replace(/\s+/g, "").length < 20) {
      throw new Error("Berkas DOCX tidak mengandung teks yang dapat dibaca.");
    }
    return {
      pages: [{ pageNumber: null, text: cleaned }],
      fullText: cleaned,
      pageCount: null,
    };
  }

  if (mimeType === "text/plain") {
    console.log("[documents/extract] Decoding plain text document");
    const cleaned = cleanText(buffer.toString("utf8"));
    if (cleaned.replace(/\s+/g, "").length < 20) {
      throw new Error("Berkas teks tidak mengandung isi yang memadai.");
    }
    return {
      pages: [{ pageNumber: null, text: cleaned }],
      fullText: cleaned,
      pageCount: null,
    };
  }

  throw new Error(`Tipe berkas tidak didukung untuk ekstraksi: ${mimeType}`);
}

export async function extractFromRemoteUrl(
  rawUrl: string,
  expectedMimeType?: string | null,
): Promise<ExtractionResult> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Protokol URL harus HTTP atau HTTPS.");
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error("Host tujuan tidak diizinkan.");
  }

  console.log("[documents/extract] Fetching remote URL:", parsed.hostname);
  const response = await fetch(parsed.toString(), {
    signal: AbortSignal.timeout(20_000),
    headers: {
      "User-Agent": "LAYANI-Knowledge-Bot/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Gagal mengunduh sumber URL (HTTP ${response.status} ${response.statusText}).`,
    );
  }

  if (response.url) {
    const finalParsed = new URL(response.url);
    if (isBlockedHostname(finalParsed.hostname)) {
      throw new Error("Host tujuan pengalihan URL tidak diizinkan.");
    }
  }

  const contentType =
    (response.headers.get("content-type") ?? expectedMimeType ?? "")
      .split(";")[0]
      ?.trim()
      .toLowerCase() ?? "";

  if (
    contentType === "application/pdf" ||
    parsed.pathname.toLowerCase().endsWith(".pdf")
  ) {
    const arrayBuffer = await response.arrayBuffer();
    return extractFromBuffer({
      buffer: Buffer.from(arrayBuffer),
      mimeType: "application/pdf",
    });
  }

  if (
    contentType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    parsed.pathname.toLowerCase().endsWith(".docx")
  ) {
    const arrayBuffer = await response.arrayBuffer();
    return extractFromBuffer({
      buffer: Buffer.from(arrayBuffer),
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
  }

  if (contentType === "text/plain") {
    const arrayBuffer = await response.arrayBuffer();
    return extractFromBuffer({
      buffer: Buffer.from(arrayBuffer),
      mimeType: "text/plain",
    });
  }

  const htmlText = await response.text();
  const cleaned = stripHtmlToText(htmlText);
  if (cleaned.replace(/\s+/g, "").length < 40) {
    throw new Error(
      "Teks dari URL terlalu sedikit atau halaman membutuhkan rendering sisi klien sehingga tidak dapat diekstrak.",
    );
  }

  return {
    pages: [{ pageNumber: null, text: cleaned }],
    fullText: cleaned,
    pageCount: null,
  };
}
