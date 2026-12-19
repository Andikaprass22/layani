import { z } from "zod";

export const feedbackTypeSchema = z.enum([
  "HELPFUL",
  "NOT_HELPFUL",
  "INACCURATE",
  "OUTDATED",
]);

export const feedbackCreateSchema = z.object({
  documentId: z.string().trim().min(1).nullable().optional(),
  feedbackType: feedbackTypeSchema,
  message: z
    .string()
    .trim()
    .max(500, "Pesan umpan balik maksimal 500 karakter")
    .nullable()
    .optional()
    .or(z.literal("")),
});
