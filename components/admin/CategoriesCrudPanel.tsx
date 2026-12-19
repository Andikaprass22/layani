"use client";

import { useState } from "react";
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
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/lib/actions/categories";

export type AdminCategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  _count: {
    serviceTopics: number;
    institutions: number;
    documents: number;
    suggestedQuestions: number;
  };
};

const ICON_OPTIONS = [
  { value: "id-card", label: "Kartu Identitas (id-card)" },
  { value: "heart-pulse", label: "Kesehatan (heart-pulse)" },
  { value: "graduation-cap", label: "Pendidikan (graduation-cap)" },
  { value: "book-open", label: "Umum / Buku (book-open)" },
];

function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function CategoriesCrudPanel({
  categories,
}: {
  categories: AdminCategoryRow[];
}) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryRow | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("book-open");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  function openCreateDialog() {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDescription("");
    setIcon("book-open");
    setSortOrder(String(categories.length));
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEditDialog(row: AdminCategoryRow) {
    setEditing(row);
    setName(row.name);
    setSlug(row.slug);
    setSlugEdited(true);
    setDescription(row.description);
    setIcon(row.icon);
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
        name,
        slug,
        description,
        icon,
        sortOrder: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
        isActive,
      };

      const result = editing
        ? await updateCategoryAction({ id: editing.id, ...payload })
        : await createCategoryAction(payload);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Kategori layanan berhasil diperbarui."
          : "Kategori layanan baru berhasil ditambahkan.",
      );
      setDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan kategori.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const result = await deleteCategoryAction(deleteTarget.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Kategori layanan berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghapus kategori layanan.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Kelola kategori utama layanan publik yang tampil di beranda dan
          halaman kategori.
        </p>
        <Button onClick={openCreateDialog} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Tambah Kategori
        </Button>
      </div>

      <div className="md:hidden divide-y divide-border rounded-xl border border-border bg-card">
        {categories.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Belum ada kategori layanan.
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-medium text-foreground break-words">
                    {cat.name}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    /layanan/{cat.slug}
                  </p>
                </div>
                <Badge variant={cat.isActive ? "secondary" : "outline"}>
                  {cat.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <p className="font-mono tabular-nums text-xs text-muted-foreground">
                Urutan {cat.sortOrder} · {cat._count.serviceTopics} topik ·{" "}
                {cat._count.institutions} instansi · {cat._count.documents}{" "}
                dokumen
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9"
                  onClick={() => openEditDialog(cat)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Ubah
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(cat)}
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
              <TableHead className="px-4 py-3">Nama & Slug</TableHead>
              <TableHead className="px-4 py-3">Ikon</TableHead>
              <TableHead className="px-4 py-3">Urutan</TableHead>
              <TableHead className="px-4 py-3">Relasi Data</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-4 py-8 text-center whitespace-normal text-muted-foreground"
                >
                  Belum ada kategori layanan.
                </TableCell>
              </TableRow>
            ) : (
              categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="min-w-[200px] px-4 py-3.5 align-top whitespace-normal">
                    <div className="font-medium text-foreground break-words">
                      {cat.name}
                    </div>
                    <div className="font-mono text-xs text-muted-foreground">
                      /layanan/{cat.slug}
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top text-xs font-mono text-muted-foreground whitespace-nowrap">
                    {cat.icon}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums whitespace-nowrap">
                    {cat.sortOrder}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums text-xs text-muted-foreground whitespace-normal">
                    {cat._count.serviceTopics} topik · {cat._count.institutions}{" "}
                    instansi · {cat._count.documents} dokumen
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                    <Badge variant={cat.isActive ? "secondary" : "outline"}>
                      {cat.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(cat)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(cat)}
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
              {editing ? "Ubah Kategori Layanan" : "Tambah Kategori Layanan"}
            </DialogTitle>
            <DialogDescription>
              Perubahan kategori langsung memperbarui tampilan publik dan rute
              layanan terkait.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="category-name">Nama Kategori</FieldLabel>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setName(nextName);
                    if (!slugEdited) {
                      setSlug(slugifyText(nextName));
                    }
                  }}
                  placeholder="Contoh: Administrasi Kependudukan"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="category-slug">Slug URL</FieldLabel>
                <Input
                  id="category-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(slugifyText(e.target.value));
                  }}
                  placeholder="administrasi"
                  required
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Ikon Kategori</FieldLabel>
                  <Select value={icon} onValueChange={setIcon}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih ikon" />
                    </SelectTrigger>
                    <SelectContent>
                      {ICON_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="category-order">Urutan Tampil</FieldLabel>
                  <Input
                    id="category-order"
                    type="number"
                    min={0}
                    max={999}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    required
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="category-desc">Deskripsi</FieldLabel>
                <Textarea
                  id="category-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ringkasan singkat cakupan layanan pada kategori ini."
                  required
                />
              </Field>

              <div className="flex items-center gap-2.5 pt-1">
                <Checkbox
                  id="category-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <label
                  htmlFor="category-active"
                  className="text-sm font-medium leading-none cursor-pointer"
                >
                  Aktifkan di halaman publik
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
                {editing ? "Simpan Perubahan" : "Simpan Kategori"}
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
            <AlertDialogTitle>Hapus Kategori Layanan?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget &&
              deleteTarget._count.serviceTopics +
                deleteTarget._count.institutions +
                deleteTarget._count.documents >
                0
                ? `Kategori "${deleteTarget.name}" masih dirujuk oleh ${deleteTarget._count.serviceTopics} topik, ${deleteTarget._count.institutions} instansi, dan ${deleteTarget._count.documents} dokumen. Penghapusan akan ditolak demi integritas data.`
                : `Kategori "${deleteTarget?.name}" akan dihapus permanen dari basis data.`}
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
              {deleting ? "Menghapus..." : "Hapus Kategori"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
