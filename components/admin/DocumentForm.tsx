"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  DocumentUpload,
  type UploadedDocumentPayload,
} from "@/components/upload/DocumentUpload";
import { createDocumentAction } from "@/lib/actions/documents";

type CategoryOption = {
  id: string;
  name: string;
};

type InstitutionOption = {
  id: string;
  name: string;
};

function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

export function DocumentForm({
  categories,
  institutions,
}: {
  categories: CategoryOption[];
  institutions: InstitutionOption[];
}) {
  const router = useRouter();
  const [sourceType, setSourceType] = useState<"FILE" | "URL">("FILE");
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [institutionId, setInstitutionId] = useState<string>("none");
  const [sourceUrl, setSourceUrl] = useState("");
  const [uploadedFile, setUploadedFile] =
    useState<UploadedDocumentPayload | null>(null);
  const [publicationDate, setPublicationDate] = useState("");
  const [effectiveDate, setEffectiveDate] = useState("");
  const [checkedAt, setCheckedAt] = useState(todayInputValue());
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const result = await createDocumentAction({
        title,
        categoryId,
        institutionId: institutionId === "none" ? null : institutionId,
        sourceType,
        sourceUrl: sourceUrl.trim() || null,
        fileKey: sourceType === "FILE" ? uploadedFile?.fileKey ?? null : null,
        fileUrl: sourceType === "FILE" ? uploadedFile?.fileUrl ?? null : null,
        fileName: sourceType === "FILE" ? uploadedFile?.fileName ?? null : null,
        mimeType: sourceType === "FILE" ? uploadedFile?.mimeType ?? null : null,
        publicationDate: publicationDate || null,
        effectiveDate: effectiveDate || null,
        checkedAt,
        notes,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        "Dokumen disimpan sebagai Draf. Jalankan pemrosesan teks sebelum mengaktifkannya.",
      );
      router.push(`/admin/documents/${result.id}`);
      router.refresh();
    } catch {
      toast.error("Gagal menyimpan dokumen.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="bg-card shadow-none">
      <CardHeader>
        <CardTitle className="text-lg">Informasi Dokumen Sumber</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs
            value={sourceType}
            onValueChange={(val) => setSourceType(val as "FILE" | "URL")}
          >
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="FILE">Unggah Berkas (PDF/DOCX/TXT)</TabsTrigger>
              <TabsTrigger value="URL">Tautan URL Resmi</TabsTrigger>
            </TabsList>

            <TabsContent value="FILE" className="pt-4 space-y-4">
              <DocumentUpload
                onUploaded={(payload) => {
                  setUploadedFile(payload);
                  if (!title.trim()) {
                    setTitle(payload.fileName.replace(/\.[^/.]+$/, ""));
                  }
                }}
                onCleared={() => setUploadedFile(null)}
              />
              <Field>
                <FieldLabel htmlFor="fileSourceUrl">
                  URL Referensi Resmi (Opsional)
                </FieldLabel>
                <Input
                  id="fileSourceUrl"
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://lomboktimurkab.go.id/..."
                />
              </Field>
            </TabsContent>

            <TabsContent value="URL" className="pt-4">
              <Field>
                <FieldLabel htmlFor="urlSource">
                  URL Dokumen atau Halaman Publik Resmi
                </FieldLabel>
                <Input
                  id="urlSource"
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://disdukcapil.lomboktimurkab.go.id/..."
                  required={sourceType === "URL"}
                />
              </Field>
            </TabsContent>
          </Tabs>

          <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field className="md:col-span-2">
              <FieldLabel htmlFor="docTitle">Judul Dokumen</FieldLabel>
              <Input
                id="docTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Petunjuk Teknis SPMB Lombok Timur Tahun 2026"
                required
              />
            </Field>

            <Field>
              <FieldLabel>Kategori Layanan</FieldLabel>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Instansi Penerbit (Opsional)</FieldLabel>
              <Select value={institutionId} onValueChange={setInstitutionId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih instansi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak dipilih</SelectItem>
                  {institutions.map((inst) => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {inst.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="publicationDate">
                Tanggal Terbit (Opsional)
              </FieldLabel>
              <Input
                id="publicationDate"
                type="date"
                value={publicationDate}
                onChange={(e) => setPublicationDate(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="effectiveDate">
                Tanggal Berlaku (Opsional)
              </FieldLabel>
              <Input
                id="effectiveDate"
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="checkedAt">Tanggal Diperiksa</FieldLabel>
              <Input
                id="checkedAt"
                type="date"
                value={checkedAt}
                onChange={(e) => setCheckedAt(e.target.value)}
                required
              />
            </Field>

            <Field className="md:col-span-2">
              <FieldLabel htmlFor="notes">Catatan Tinjauan (Opsional)</FieldLabel>
              <Textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan ruang lingkup dokumen atau wilayah berlakunya..."
              />
            </Field>
          </FieldGroup>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/documents")}
            >
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Simpan sebagai Draf
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
