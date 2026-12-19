import { z } from "zod";

export const assistantTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
});

export const assistantRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong")
    .max(1000, "Pesan maksimal 1000 karakter"),
  categorySlug: z
    .enum(["administrasi", "kesehatan", "pendidikan"])
    .nullable()
    .optional(),
  history: z.array(assistantTurnSchema).max(6).optional(),
});
