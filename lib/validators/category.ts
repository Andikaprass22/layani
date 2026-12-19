import { z } from "zod";

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(500),
  icon: z.string().trim().min(2).max(50),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const categoryUpdateSchema = categoryCreateSchema.partial().extend({
  id: z.string().trim().min(1),
});

export const serviceTopicCreateSchema = z.object({
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih"),
  institutionId: z.string().trim().min(1).nullable().optional(),
  name: z.string().trim().min(2, "Nama topik minimal 2 karakter").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(500),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const serviceTopicUpdateSchema = serviceTopicCreateSchema.partial().extend({
  id: z.string().trim().min(1),
});
