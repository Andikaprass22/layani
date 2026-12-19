import { z } from "zod";

export const documentSourceTypeSchema = z.enum(["FILE", "URL"]);
export const verificationStatusSchema = z.enum([
  "DRAFT",
  "UNVERIFIED",
  "ACTIVE",
  "OUTDATED",
  "ARCHIVED",
]);

export const documentCreateSchema = z
  .object({
    categoryId: z.string().trim().min(1, "Kategori wajib dipilih"),
    institutionId: z.string().trim().min(1).nullable().optional(),
    title: z.string().trim().min(3, "Judul dokumen minimal 3 karakter").max(200),
    sourceType: documentSourceTypeSchema,
    sourceUrl: z.string().trim().url("URL sumber tidak valid").nullable().optional().or(z.literal("")),
    fileKey: z.string().trim().min(1).nullable().optional(),
    fileUrl: z.string().trim().url().nullable().optional(),
    fileName: z.string().trim().min(1).nullable().optional(),
    mimeType: z
      .enum([
        "application/pdf",
        "text/plain",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ])
      .nullable()
      .optional(),
    publicationDate: z.coerce.date().nullable().optional(),
    effectiveDate: z.coerce.date().nullable().optional(),
    checkedAt: z.coerce.date(),
    notes: z.string().trim().max(1000).nullable().optional().or(z.literal("")),
  })
  .superRefine((val, ctx) => {
    if (val.sourceType === "FILE" && (!val.fileUrl || !val.fileKey)) {
      ctx.addIssue({
        code: "custom",
        path: ["fileUrl"],
        message: "Berkas dokumen wajib diunggah untuk tipe FILE",
      });
    }
    if (val.sourceType === "URL" && !val.sourceUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["sourceUrl"],
        message: "URL sumber wajib diisi untuk tipe URL",
      });
    }
  });

export const documentUpdateSchema = z.object({
  categoryId: z.string().trim().min(1).optional(),
  institutionId: z.string().trim().min(1).nullable().optional(),
  title: z.string().trim().min(3).max(200).optional(),
  sourceUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  publicationDate: z.coerce.date().nullable().optional(),
  effectiveDate: z.coerce.date().nullable().optional(),
  checkedAt: z.coerce.date().optional(),
  verificationStatus: verificationStatusSchema.optional(),
  notes: z.string().trim().max(1000).nullable().optional().or(z.literal("")),
});
