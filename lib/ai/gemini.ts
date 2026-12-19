import { GoogleGenAI } from "@google/genai";
import { env, requireGeminiApiKey } from "@/lib/env";

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = requireGeminiApiKey();
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

export async function generateQueryEmbedding(
  text: string,
  signal?: AbortSignal,
): Promise<number[]> {
  const client = getGeminiClient();
  console.log("[ai/gemini] Generating 768-dim query embedding");
  const response = await client.models.embedContent({
    model: env.GEMINI_EMBEDDING_MODEL,
    contents: [text],
    config: {
      outputDimensionality: 768,
      abortSignal: signal,
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (!values || values.length === 0) {
    throw new Error("Gagal menghasilkan embedding pertanyaan dari Gemini API.");
  }

  return values;
}

export type StructuredRagModelOutput = {
  sufficientEvidence: boolean;
  directAnswer: string;
  explanation: string;
  steps: string[];
  checklist: string[];
  importantNotes: string[];
  usedChunkIds: string[];
};

const RAG_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    sufficientEvidence: {
      type: "boolean",
      description:
        "True hanya jika konteks dokumen yang diberikan benar-benar cukup untuk menjawab pertanyaan tanpa mengarang.",
    },
    directAnswer: {
      type: "string",
      description:
        "Jawaban langsung yang hangat, ramah, dan mudah dipahami seperti berbicara dengan teman.",
    },
    explanation: {
      type: "string",
      description:
        "Penjelasan lengkap yang natural dan bersumber hanya pada kutipan dokumen yang diberikan, termasuk membedakan aturan nasional vs daerah atau menjelaskan konflik antar sumber jika ada.",
    },
    steps: {
      type: "array",
      items: { type: "string" },
      description:
        "Daftar langkah prosedural yang secara eksplisit tercantum dalam sumber.",
    },
    checklist: {
      type: "array",
      items: { type: "string" },
      description:
        "Daftar berkas/persyaratan yang eksplisit tercantum dalam sumber (kosongkan jika tidak ada di sumber).",
    },
    importantNotes: {
      type: "array",
      items: { type: "string" },
      description:
        "Catatan penting, batasan keaktualan sumber, atau disclaimer non-pemerintah.",
    },
    usedChunkIds: {
      type: "array",
      items: { type: "string" },
      description:
        "Daftar persis chunkId dari konteks yang benar-benar dikutip atau digunakan.",
    },
  },
  required: [
    "sufficientEvidence",
    "directAnswer",
    "explanation",
    "steps",
    "checklist",
    "importantNotes",
    "usedChunkIds",
  ],
} as const;

export function parseStructuredRagOutput(
  rawText: string,
): StructuredRagModelOutput {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as Partial<StructuredRagModelOutput>;
  if (
    typeof parsed.sufficientEvidence !== "boolean" ||
    typeof parsed.directAnswer !== "string"
  ) {
    throw new Error("Format respons AI tidak sesuai struktur yang diharapkan.");
  }

  return {
    sufficientEvidence: parsed.sufficientEvidence,
    directAnswer: parsed.directAnswer,
    explanation: typeof parsed.explanation === "string" ? parsed.explanation : "",
    steps: Array.isArray(parsed.steps)
      ? parsed.steps.filter((s): s is string => typeof s === "string")
      : [],
    checklist: Array.isArray(parsed.checklist)
      ? parsed.checklist.filter((s): s is string => typeof s === "string")
      : [],
    importantNotes: Array.isArray(parsed.importantNotes)
      ? parsed.importantNotes.filter((s): s is string => typeof s === "string")
      : [],
    usedChunkIds: Array.isArray(parsed.usedChunkIds)
      ? parsed.usedChunkIds.filter((s): s is string => typeof s === "string")
      : [],
  };
}

export async function generateGroundedAnswer(params: {
  systemInstruction: string;
  prompt: string;
  signal?: AbortSignal;
}): Promise<StructuredRagModelOutput> {
  const client = getGeminiClient();
  console.log("[ai/gemini] Generating grounded answer with store=false", {
    model: env.GEMINI_MODEL,
  });

  const interaction = await client.interactions.create(
    {
      model: env.GEMINI_MODEL,
      input: params.prompt,
      system_instruction: params.systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RAG_RESPONSE_SCHEMA,
      },
    },
    {
      signal: params.signal,
    },
  );

  const rawText = interaction.output_text;
  if (!rawText) {
    throw new Error("Model AI tidak mengembalikan teks jawaban.");
  }

  return parseStructuredRagOutput(rawText);
}

export async function generateCasualReply(params: {
  systemInstruction: string;
  prompt: string;
  signal?: AbortSignal;
}): Promise<string> {
  const client = getGeminiClient();
  console.log("[ai/gemini] Generating casual conversational reply with store=false", {
    model: env.GEMINI_MODEL,
  });

  const interaction = await client.interactions.create(
    {
      model: env.GEMINI_MODEL,
      input: params.prompt,
      system_instruction: params.systemInstruction,
      store: false,
    },
    {
      signal: params.signal,
    },
  );

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    return "Halo! Ada yang bisa saya bantu hari ini seputar layanan publik di Lombok Timur?";
  }
  return rawText;
}
