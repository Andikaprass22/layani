import { z } from "zod";

export const suggestedQuestionCreateSchema = z.object({
  categoryId: z.string().trim().min(1).nullable().optional(),
  question: z.string().trim().min(5, "Pertanyaan minimal 5 karakter").max(200),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const suggestedQuestionUpdateSchema = suggestedQuestionCreateSchema
  .partial()
  .extend({
    id: z.string().trim().min(1),
  });
