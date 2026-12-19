"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  Cpu,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  deleteDocumentAction,
  updateDocumentAction,
} from "@/lib/actions/documents";

type DocumentDetail = {
  id: string;
  title: string;
  categoryId: string;
  institutionId: string | null;
  sourceType: "FILE" | "URL";
  sourceUrl: string | null;
  fileUrl: string | null;
  fileName: string | null;
  publicationDate: string | null;
  effectiveDate: string | null;
  checkedAt: string;
  verificationStatus: "DRAFT" | "UNVERIFIED" | "ACTIVE" | "OUTDATED" | "ARCHIVED";
  processingStatus: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  processingError: string | null;
  extractedText: string | null;
  pageCount: number | null;
  version: number;
  notes: string | null;
  chunkCount: number;
};

type OptionItem = {
  id: string;
  name: string;
};

function toDateInput(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function DocumentDetailPanel({
  doc,
  categories,
  institutions,
}: {
  doc: DocumentDetail;
  categories: OptionItem[];
  institutions: OptionItem[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(doc.title);
  const [categoryId, setCategoryId] = useState(doc.categoryId);
  const [institutionId, setInstitutionId] = useState(doc.institutionId ?? "none");
  const [sourceUrl, setSourceUrl] = useState(doc.sourceUrl ?? "");
  const [publicationDate, setPublicationDate] = useState(
    toDateInput(doc.publicationDate),
  );
  const [effectiveDate, setEffectiveDate] = useState(
    toDateInput(doc.effectiveDate),
  );
  const [checkedAt, setCheckedAt] = useState(toDateInput(doc.checkedAt));
  const [verificationStatus, setVerificationStatus] = useState(
    doc.verificationStatus,
  );
  const [notes, setNotes] = useState(doc.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateDocumentAction(doc.id, {
        title,
        categoryId,
        institutionId: institutionId === "none" ? null : institutionId,
        sourceUrl: sourceUrl.trim() || null,
        publicationDate: publicationDate || null,
        effectiveDate: effectiveDate || null,
        checkedAt,
        verificationStatus,
        notes,
      });

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success("Perubahan metadata & status dokumen disimpan.");
      router.refresh();
    } catch {
      toast.error("Gagal memperbarui dokumen.");
    } finally {
      setSaving(false);
    }
  }

  async function handleProcess() {
    setProcessing(true);
    try {
      const response = await fetch(`/api/admin/documents/${doc.id}/process`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? "Pemrosesan dokumen gagal.");
        router.refresh();
        return;
      }
      toast.success(
        `Dokumen selesai diproses (${data.chunkCount} potongan teks terindeks).`,
      );
      router.refresh();
    } catch {
      toast.error("Gagal menjalankan pemrosesan dokumen.");
    } finally {
      setProcessing(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await deleteDocumentAction(doc.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Dokumen beserta potongan teks telah dihapus.");
      router.push("/admin/documents");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus dokumen.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={doc.verificationStatus === "ACTIVE" ? "secondary" : "outline"}>
            Verifikasi: {doc.verificationStatus}
          </Badge>
          <Badge variant={doc.processingStatus === "FAILED" ? "destructive" : "outline"}>
            Proses: {doc.processingStatus}
          </Badge>
          <Badge variant="outline">Chunks: {doc.chunkCount}</Badge>
          <Badge variant="outline">Versi: v{doc.version}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={handleProcess}
            disabled={processing}
          >
            {processing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <Cpu className="mr-2 h-4 w-4" />
                {doc.processingStatus === "COMPLETED"
                  ? "Proses Ulang & Indeks"
                  : "Proses & Ekstrak Teks"}
              </>
            )}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" type="button" disabled={deleting}>
                <Trash2 className="mr-2 h-4 w-4" />
                Hapus
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus Dokumen Sumber?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tindakan ini menghapus dokumen, seluruh potongan teks terindeks,
                  dan berkas terkait secara permanen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>
                  Ya, Hapus Permanen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {doc.processingStatus === "FAILED" && doc.processingError && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Pemrosesan Dokumen Gagal</AlertTitle>
          <AlertDescription>{doc.processingError}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="metadata">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="metadata">Metadata & Status</TabsTrigger>
          <TabsTrigger value="extracted">
            Teks Hasil Ekstraksi ({doc.pageCount ?? "?"} hal.)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="metadata" className="pt-4">
          <Card className="bg-card shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Ubah Metadata & Status</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="detailTitle">Judul Dokumen</FieldLabel>
                    <Input
                      id="detailTitle"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Kategori</FieldLabel>
                    <Select value={categoryId} onValueChange={setCategoryId}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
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
                    <FieldLabel>Instansi Penerbit</FieldLabel>
                    <Select
                      value={institutionId}
                      onValueChange={setInstitutionId}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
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
                    <FieldLabel>Status Verifikasi</FieldLabel>
                    <Select
                      value={verificationStatus}
                      onValueChange={(v) =>
                        setVerificationStatus(
                          v as DocumentDetail["verificationStatus"],
                        )
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">DRAFT</SelectItem>
                        <SelectItem value="UNVERIFIED">UNVERIFIED</SelectItem>
                        <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                        <SelectItem value="OUTDATED">OUTDATED</SelectItem>
                        <SelectItem value="ARCHIVED">ARCHIVED</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="detailCheckedAt">
                      Tanggal Diperiksa
                    </FieldLabel>
                    <Input
                      id="detailCheckedAt"
                      type="date"
                      value={checkedAt}
                      onChange={(e) => setCheckedAt(e.target.value)}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="detailPubDate">
                      Tanggal Terbit
                    </FieldLabel>
                    <Input
                      id="detailPubDate"
                      type="date"
                      value={publicationDate}
                      onChange={(e) => setPublicationDate(e.target.value)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="detailEffDate">
                      Tanggal Berlaku
                    </FieldLabel>
                    <Input
                      id="detailEffDate"
                      type="date"
                      value={effectiveDate}
                      onChange={(e) => setEffectiveDate(e.target.value)}
                    />
                  </Field>

                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="detailSourceUrl">URL Sumber</FieldLabel>
                    <Input
                      id="detailSourceUrl"
                      type="url"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                    />
                  </Field>

                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="detailNotes">Catatan</FieldLabel>
                    <Textarea
                      id="detailNotes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </Field>
                </FieldGroup>

                {doc.fileUrl && (
                  <p className="text-xs text-muted-foreground">
                    Berkas terunggah:{" "}
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {doc.fileName ?? doc.fileUrl}
                    </a>
                  </p>
                )}

                <div className="flex justify-end">
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Simpan Perubahan
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="extracted" className="pt-4">
          <Card className="bg-card shadow-none">
            <CardHeader>
              <CardTitle className="text-base">
                Pratinjau Teks Hasil Ekstraksi
              </CardTitle>
            </CardHeader>
            <CardContent>
              {doc.extractedText ? (
                <ScrollArea className="h-[420px] rounded-lg border border-border bg-muted/20 p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-foreground leading-relaxed">
                    {doc.extractedText}
                  </pre>
                </ScrollArea>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Belum ada teks hasil ekstraksi. Klik tombol &quot;Proses &
                  Ekstrak Teks&quot; di atas terlebih dahulu.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
