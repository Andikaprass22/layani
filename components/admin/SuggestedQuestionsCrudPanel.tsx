"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  createSuggestedQuestionAction,
  deleteSuggestedQuestionAction,
  updateSuggestedQuestionAction,
} from "@/lib/actions/suggested-questions";

export type AdminSuggestedQuestionRow = {
  id: string;
  categoryId: string | null;
  question: string;
  sortOrder: number;
  isActive: boolean;
  category: { id: string; name: string; slug: string } | null;
};

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
};

export function SuggestedQuestionsCrudPanel({
  questions,
  categories,
}: {
  questions: AdminSuggestedQuestionRow[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [filterCategory, setFilterCategory] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminSuggestedQuestionRow | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] =
    useState<AdminSuggestedQuestionRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [categoryId, setCategoryId] = useState("none");
  const [question, setQuestion] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const filteredQuestions = useMemo(() => {
    return questions.filter((item) => {
      if (filterCategory === "all") return true;
      if (filterCategory === "general") return item.categoryId === null;
      return item.categoryId === filterCategory;
    });
  }, [questions, filterCategory]);

  function openCreateDialog() {
    setEditing(null);
    setCategoryId(
      filterCategory !== "all" && filterCategory !== "general"
        ? filterCategory
        : "none",
    );
    setQuestion("");
    setSortOrder(String(questions.length));
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEditDialog(row: AdminSuggestedQuestionRow) {
    setEditing(row);
    setCategoryId(row.categoryId ?? "none");
    setQuestion(row.question);
    setSortOrder(String(row.sortOrder));
    setIsActive(row.isActive);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const parsedOrder = Number.parseInt(sortOrder, 10);
      const payload = {
        categoryId: categoryId === "none" ? null : categoryId,
        question,
        sortOrder: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
        isActive,
      };

      const result = editing
        ? await updateSuggestedQuestionAction({ id: editing.id, ...payload })
        : await createSuggestedQuestionAction(payload);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Pertanyaan populer berhasil diperbarui."
          : "Pertanyaan populer baru berhasil ditambahkan.",
      );
      setDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan pertanyaan populer.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const result = await deleteSuggestedQuestionAction(deleteTarget.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Pertanyaan populer berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghapus pertanyaan populer.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-60">
            <SelectValue placeholder="Filter kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            <SelectItem value="general">Umum (Tanpa Kategori)</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={openCreateDialog} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Tambah Pertanyaan Populer
        </Button>
      </div>

      <div className="md:hidden divide-y divide-border rounded-xl border border-border bg-card">
        {filteredQuestions.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Belum ada pertanyaan populer untuk filter ini.
          </div>
        ) : (
          filteredQuestions.map((item) => (
            <div key={item.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 flex-1 font-medium text-foreground leading-snug break-words">
                  {item.question}
                </p>
                <Badge variant={item.isActive ? "secondary" : "outline"}>
                  {item.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {item.category ? item.category.name : "Umum"} ·{" "}
                <span className="font-mono tabular-nums">
                  Urutan {item.sortOrder}
                </span>
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9"
                  onClick={() => openEditDialog(item)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Ubah
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block rounded-xl border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 py-3">Pertanyaan</TableHead>
              <TableHead className="px-4 py-3">Kategori</TableHead>
              <TableHead className="px-4 py-3">Urutan</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQuestions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="px-4 py-8 text-center whitespace-normal text-muted-foreground"
                >
                  Belum ada pertanyaan populer untuk filter ini.
                </TableCell>
              </TableRow>
            ) : (
              filteredQuestions.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="min-w-[240px] max-w-md px-4 py-3.5 align-top whitespace-normal font-medium leading-snug break-words">
                    {item.question}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top whitespace-normal text-sm">
                    {item.category ? item.category.name : "Umum"}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums whitespace-nowrap">
                    {item.sortOrder}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                    <Badge variant={item.isActive ? "secondary" : "outline"}>
                      {item.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Ubah Pertanyaan Populer" : "Tambah Pertanyaan Populer"}
            </DialogTitle>
            <DialogDescription>
              Pertanyaan aktif tampil sebagai tombol saran di Beranda, halaman
              Kategori, dan keadaan awal Asisten AI.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup>
              <Field>
                <FieldLabel>Kategori Layanan (Opsional)</FieldLabel>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Umum / Lintas Kategori</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="suggested-question-text">
                  Teks Pertanyaan
                </FieldLabel>
                <Textarea
                  id="suggested-question-text"
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Contoh: Bagaimana cara mengurus KTP-el di Lombok Timur?"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="suggested-question-order">
                  Urutan Tampil
                </FieldLabel>
                <Input
                  id="suggested-question-order"
                  type="number"
                  min={0}
                  max={999}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  required
                />
              </Field>

              <div className="flex items-center gap-2.5 pt-1">
                <Checkbox
                  id="suggested-question-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <label
                  htmlFor="suggested-question-active"
                  className="text-sm font-medium leading-none cursor-pointer"
                >
                  Aktifkan sebagai pertanyaan saran publik
                </label>
              </div>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={submitting}
              >
                Batal
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {editing ? "Simpan Perubahan" : "Simpan Pertanyaan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Pertanyaan Populer?</AlertDialogTitle>
            <AlertDialogDescription>
              Pertanyaan &ldquo;{deleteTarget?.question}&rdquo; akan dihapus
              permanen dan langsung hilang dari daftar saran publik.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Menghapus..." : "Hapus Pertanyaan"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
