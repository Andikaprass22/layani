import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildInsufficientEvidenceResponse,
  detectServiceCategory,
  isCasualConversation,
  verifyCitationsAgainstChunks,
} from "../lib/ai/rag";
import { parseStructuredRagOutput } from "../lib/ai/gemini";
import {
  evaluateEvidenceSufficiency,
  type RetrievedChunk,
} from "../lib/ai/retrieval";

function makeChunk(overrides: Partial<RetrievedChunk> = {}): RetrievedChunk {
  return {
    chunkId: "chunk-1",
    documentId: "doc-1",
    title: "Panduan KTP-el Lombok Timur",
    categorySlug: "administrasi",
    institutionName: "Disdukcapil Lombok Timur",
    publicationDate: "2026-01-10T00:00:00.000Z",
    checkedAt: "2026-12-15T00:00:00.000Z",
    pageNumber: 2,
    sourceUrl: "https://dukcapil.lomboktimurkab.go.id/ktp-el",
    fileUrl: null,
    verificationStatus: "ACTIVE",
    content: "Pemohon membawa Kartu Keluarga asli ke kantor layanan.",
    similarity: 0.82,
    ...overrides,
  };
}

describe("LAYANI RAG Grounding & Citation Integrity", () => {
  test("detects all three primary categories and honors explicit category", () => {
    expect(
      detectServiceCategory("Bagaimana cara mengurus KTP-el di Lombok Timur?"),
    ).toBe("administrasi");
    expect(
      detectServiceCategory("Bagaimana cara mengetahui status kepesertaan BPJS Kesehatan?"),
    ).toBe("kesehatan");
    expect(
      detectServiceCategory("Apa saja jalur pendaftaran murid baru di sekolah?"),
    ).toBe("pendidikan");
    expect(
      detectServiceCategory("Informasi umum", "kesehatan"),
    ).toBe("kesehatan");
  });

  test("rejects low-similarity and non-ACTIVE chunks in sufficiency gate", () => {
    const lowSim = makeChunk({ similarity: 0.25 });
    const outdated = makeChunk({
      chunkId: "chunk-2",
      verificationStatus: "OUTDATED",
      similarity: 0.91,
    });

    const result = evaluateEvidenceSufficiency([lowSim, outdated]);
    expect(result.sufficient).toBe(false);
    expect(result.qualifiedChunks).toHaveLength(0);
  });

  test("strips hallucinated or inactive citation IDs", () => {
    const validChunk = makeChunk();
    const unverifiedChunk = makeChunk({
      chunkId: "chunk-unverified",
      documentId: "doc-unverified",
      verificationStatus: "UNVERIFIED",
    });

    const verified = verifyCitationsAgainstChunks(
      ["chunk-1", "hallucinated-chunk-99", "chunk-unverified"],
      [validChunk, unverifiedChunk],
    );

    expect(verified).toHaveLength(1);
    expect(verified[0]?.documentId).toBe("doc-1");
    expect(verified[0]?.pageNumber).toBe(2);
    expect(verified[0]?.sourceUrl).toBe(
      "https://dukcapil.lomboktimurkab.go.id/ktp-el",
    );
  });

  test("builds honest insufficient-evidence response without fake citations", () => {
    const response = buildInsufficientEvidenceResponse({
      detectedCategory: "pendidikan",
      suggestedDirectoryLinks: [
        {
          name: "Dinas Pendidikan dan Kebudayaan Lombok Timur",
          website: "https://dikbud.lomboktimurkab.go.id",
          sourceUrl: "https://dikbud.lomboktimurkab.go.id",
        },
      ],
    });

    expect(response.status).toBe("insufficient_evidence");
    expect(response.sources).toHaveLength(0);
    expect(response.answer.checklist).toHaveLength(0);
    expect(response.suggestedDirectoryLinks).toHaveLength(1);
  });

  test("distinguishes casual greetings/chit-chat from procedural public-service queries", () => {
    expect(isCasualConversation("Halo, apa kabar?")).toBe(true);
    expect(isCasualConversation("Makasih ya bantuannya!")).toBe(true);
    expect(
      isCasualConversation("Bagaimana cara mengurus KTP-el di Lombok Timur?"),
    ).toBe(false);
    expect(
      isCasualConversation("Apa saja syarat daftar BPJS Kesehatan?"),
    ).toBe(false);
    expect(
      isCasualConversation("Saya mau tanya soal layanan kesehatan"),
    ).toBe(false);
    expect(
      isCasualConversation("Info beasiswa untuk siswa di Lombok Timur"),
    ).toBe(false);
    expect(
      isCasualConversation("Kepala saya sakit dan butuh obat"),
    ).toBe(false);
    expect(isCasualConversation("Kalau hilang?")).toBe(false);
  });

  test("parseStructuredRagOutput strips markdown JSON fences safely", () => {
    const parsed = parseStructuredRagOutput(
      '```json\n{"sufficientEvidence":true,"directAnswer":"Ya","explanation":"Detail","steps":[],"checklist":[],"importantNotes":[],"usedChunkIds":["c1"]}\n```',
    );
    expect(parsed.sufficientEvidence).toBe(true);
    expect(parsed.usedChunkIds).toEqual(["c1"]);
  });

  test("enforces conversation privacy: no DB conversation table and no browser storage in AssistantClient", () => {
    const schema = readFileSync(
      join(process.cwd(), "prisma", "schema.prisma"),
      "utf8",
    );
    expect(schema).not.toMatch(/model\s+(Conversation|ChatMessage|ChatHistory)/i);

    const assistantClient = readFileSync(
      join(process.cwd(), "components", "public", "AssistantClient.tsx"),
      "utf8",
    );
    expect(assistantClient).not.toMatch(/localStorage|indexedDB|sessionStorage/i);
  });
});
