import { z } from "zod";

export const institutionStatusSchema = z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]);

export const institutionCreateSchema = z.object({
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih"),
  name: z.string().trim().min(2, "Nama instansi minimal 2 karakter").max(160),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(1000),
  website: z.string().trim().url("URL situs resmi tidak valid").nullable().optional().or(z.literal("")),
  address: z.string().trim().max(300).nullable().optional().or(z.literal("")),
  phone: z.string().trim().max(50).nullable().optional().or(z.literal("")),
  email: z.string().trim().email("Email tidak valid").nullable().optional().or(z.literal("")),
  sourceUrl: z.string().trim().url("Tautan sumber informasi wajib berupa URL valid"),
  lastCheckedAt: z.coerce.date(),
  status: institutionStatusSchema.default("ACTIVE"),
});

export const institutionUpdateSchema = institutionCreateSchema.partial().extend({
  id: z.string().trim().min(1),
});
