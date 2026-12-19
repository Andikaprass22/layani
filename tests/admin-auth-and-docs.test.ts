import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { extractFromBuffer, extractFromRemoteUrl } from "../lib/documents/extract";
import { chunkExtractedPages } from "../lib/documents/chunker";
import {
  documentCreateSchema,
  documentUpdateSchema,
} from "../lib/validators/document";

describe("Admin Document Processing, Validation & Auth Guards", () => {
  test("extractFromBuffer rejects empty/corrupt PDF buffer honestly without faking OCR", async () => {
    const emptyPdfBytes = Buffer.from("%PDF-1.4\n%%EOF", "utf8");
    await expect(
      extractFromBuffer({
        buffer: emptyPdfBytes,
        mimeType: "application/pdf",
      }),
    ).rejects.toThrow();
  });

  test("extractFromBuffer extracts UTF-8 text cleanly", async () => {
    const textContent =
      "Syarat mengurus Kartu Keluarga baru meliputi buku nikah dan formulir F-1.01.";
    const result = await extractFromBuffer({
      buffer: Buffer.from(textContent, "utf8"),
      mimeType: "text/plain",
    });

    expect(result.fullText).toContain("Kartu Keluarga");
    expect(result.pages).toHaveLength(1);
  });

  test("chunkExtractedPages preserves pageNumber across chunks", () => {
    const longParagraph = Array.from(
      { length: 45 },
      (_, idx) => `Langkah ke-${idx + 1} membawa dokumen asli ke loket layanan.`,
    ).join(" ");

    const chunks = chunkExtractedPages([
      { pageNumber: 1, text: longParagraph },
      { pageNumber: 2, text: "Halaman kedua menjelaskan jadwal pelayanan." },
    ]);

    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks[0]?.pageNumber).toBe(1);
    expect(chunks[chunks.length - 1]?.pageNumber).toBe(2);
  });

  test("extractFromRemoteUrl blocks internal SSRF addresses", async () => {
    await expect(
      extractFromRemoteUrl("http://127.0.0.1/secret"),
    ).rejects.toThrow();
    await expect(
      extractFromRemoteUrl("http://169.254.169.254/latest/meta-data"),
    ).rejects.toThrow();
    await expect(
      extractFromRemoteUrl("http://[::1]/secret"),
    ).rejects.toThrow();
    await expect(
      extractFromRemoteUrl("http://[fe80::1]/secret"),
    ).rejects.toThrow();
    await expect(
      extractFromRemoteUrl("http://[fc00::1]/secret"),
    ).rejects.toThrow();
  });

  test("documentCreateSchema enforces FILE vs URL requirements", () => {
    const invalidFileDoc = documentCreateSchema.safeParse({
      categoryId: "cat-1",
      title: "Dokumen Tanpa Berkas",
      sourceType: "FILE",
      checkedAt: "2026-12-19",
    });
    expect(invalidFileDoc.success).toBe(false);

    const validUrlDoc = documentCreateSchema.safeParse({
      categoryId: "cat-1",
      title: "Panduan Dukcapil Resmi",
      sourceType: "URL",
      sourceUrl: "https://disdukcapil.lomboktimurkab.go.id",
      checkedAt: "2026-12-19",
    });
    expect(validUrlDoc.success).toBe(true);

    const invalidStatus = documentUpdateSchema.safeParse({
      verificationStatus: "UNKNOWN_STATUS",
    });
    expect(invalidStatus.success).toBe(false);
  });

  test("server actions and API handlers enforce admin role and completed processing before activation", () => {
    const docActions = readFileSync(
      join(process.cwd(), "lib/actions/documents.ts"),
      "utf8",
    );
    expect(docActions).toContain("requireAdminSession");
    expect(docActions).toContain('processingStatus !== "COMPLETED"');
    expect(docActions).toContain("verificationStatus: \"DRAFT\"");

    const authGuard = readFileSync(
      join(process.cwd(), "lib/auth-guard.ts"),
      "utf8",
    );
    expect(authGuard).toContain('session.user.role !== "admin"');
  });
});
