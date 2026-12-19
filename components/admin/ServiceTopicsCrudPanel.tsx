"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
  createServiceTopicAction,
  deleteServiceTopicAction,
  updateServiceTopicAction,
} from "@/lib/actions/service-topics";

export type AdminServiceTopicRow = {
  id: string;
  categoryId: string;
  institutionId: string | null;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  category: { id: string; name: string; slug: string };
  institution: { id: string; name: string } | null;
};

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
};

type InstitutionOption = {
  id: string;
  name: string;
};

function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ServiceTopicsCrudPanel({
  topics,
  categories,
  institutions,
}: {
  topics: AdminServiceTopicRow[];
  categories: CategoryOption[];
  institutions: InstitutionOption[];
}) {
  const router = useRouter();
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminServiceTopicRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminServiceTopicRow | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [institutionId, setInstitutionId] = useState("none");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topics.filter((topic) => {
      if (filterCategory !== "all" && topic.categoryId !== filterCategory) {
        return false;
      }
      if (
        q &&
        !topic.name.toLowerCase().includes(q) &&
        !topic.slug.toLowerCase().includes(q) &&
        !topic.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [topics, filterCategory, searchQuery]);

  function openCreateDialog() {
    setEditing(null);
    setCategoryId(
      filterCategory !== "all" ? filterCategory : (categories[0]?.id ?? ""),
    );
    setInstitutionId("none");
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDescription("");
    setSortOrder(String(topics.length));
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEditDialog(row: AdminServiceTopicRow) {
    setEditing(row);
    setCategoryId(row.categoryId);
    setInstitutionId(row.institutionId ?? "none");
    setName(row.name);
    setSlug(row.slug);
    setSlugEdited(true);
    setDescription(row.description);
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
        categoryId,
        institutionId: institutionId === "none" ? null : institutionId,
        name,
        slug,
        description,
        sortOrder: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
        isActive,
      };

      const result = editing
        ? await updateServiceTopicAction({ id: editing.id, ...payload })
        : await createServiceTopicAction(payload);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Topik layanan berhasil diperbarui."
          : "Topik layanan baru berhasil ditambahkan.",
      );
      setDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan topik layanan.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const result = await deleteServiceTopicAction(deleteTarget.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Topik layanan berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghapus topik layanan.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari topik layanan..."
              className="pl-9"
            />
          </div>

          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="Filter kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={openCreateDialog}
          size="sm"
          className="gap-1.5"
          disabled={categories.length === 0}
        >
          <Plus className="h-4 w-4" />
          Tambah Topik Layanan
        </Button>
      </div>

      <div className="md:hidden divide-y divide-border rounded-xl border border-border bg-card">
        {filteredTopics.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Tidak ada topik layanan yang sesuai.
          </div>
        ) : (
          filteredTopics.map((topic) => (
            <div key={topic.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-medium text-foreground break-words">
                    {topic.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {topic.category.name}
                  </p>
                </div>
                <Badge variant={topic.isActive ? "secondary" : "outline"}>
                  {topic.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed break-words">
                {topic.description}
              </p>
              <p className="text-xs text-muted-foreground">
                Instansi: {topic.institution?.name ?? "Umum / Tidak ditautkan"}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9"
                  onClick={() => openEditDialog(topic)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Ubah
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(topic)}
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
              <TableHead className="px-4 py-3">Topik Layanan</TableHead>
              <TableHead className="px-4 py-3">Kategori</TableHead>
              <TableHead className="px-4 py-3">Instansi Terkait</TableHead>
              <TableHead className="px-4 py-3">Urutan</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTopics.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-4 py-8 text-center whitespace-normal text-muted-foreground"
                >
                  Tidak ada topik layanan yang sesuai.
                </TableCell>
              </TableRow>
            ) : (
              filteredTopics.map((topic) => (
                <TableRow key={topic.id}>
                  <TableCell className="min-w-[200px] max-w-[280px] px-4 py-3.5 align-top whitespace-normal">
                    <div className="font-medium text-foreground break-words">
                      {topic.name}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {topic.description}
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top whitespace-normal text-sm">
                    {topic.category.name}
                  </TableCell>
                  <TableCell className="min-w-[160px] max-w-[220px] px-4 py-3.5 align-top whitespace-normal text-xs text-muted-foreground leading-relaxed">
                    {topic.institution?.name ?? "Umum / Tidak ditautkan"}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums whitespace-nowrap">
                    {topic.sortOrder}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                    <Badge variant={topic.isActive ? "secondary" : "outline"}>
                      {topic.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(topic)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(topic)}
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
              {editing ? "Ubah Topik Layanan" : "Tambah Topik Layanan"}
            </DialogTitle>
            <DialogDescription>
              Topik layanan aktif tampil pada kartu kategori di beranda dan
              halaman `/layanan/[slug]`.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup>
              <Field>
                <FieldLabel>Kategori Induk</FieldLabel>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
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
                <FieldLabel htmlFor="topic-name">Nama Topik</FieldLabel>
                <Input
                  id="topic-name"
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setName(nextName);
                    if (!slugEdited) {
                      setSlug(slugifyText(nextName));
                    }
                  }}
                  placeholder="Contoh: Kartu Tanda Penduduk Elektronik (KTP-el)"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="topic-slug">Slug Topik</FieldLabel>
                <Input
                  id="topic-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(slugifyText(e.target.value));
                  }}
                  placeholder="ktp-el"
                  required
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Instansi Terkait (Opsional)</FieldLabel>
                  <Select
                    value={institutionId}
                    onValueChange={setInstitutionId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih instansi" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tidak ditautkan</SelectItem>
                      {institutions.map((inst) => (
                        <SelectItem key={inst.id} value={inst.id}>
                          {inst.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="topic-order">Urutan Tampil</FieldLabel>
                  <Input
                    id="topic-order"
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
                <FieldLabel htmlFor="topic-desc">Deskripsi Topik</FieldLabel>
                <Textarea
                  id="topic-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Penjelasan ringkas mengenai layanan pada topik ini."
                  required
                />
              </Field>

              <div className="flex items-center gap-2.5 pt-1">
                <Checkbox
                  id="topic-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <label
                  htmlFor="topic-active"
                  className="text-sm font-medium leading-none cursor-pointer"
                >
                  Tampilkan topik di halaman publik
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
                {editing ? "Simpan Perubahan" : "Simpan Topik"}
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
            <AlertDialogTitle>Hapus Topik Layanan?</AlertDialogTitle>
            <AlertDialogDescription>
              Topik &ldquo;{deleteTarget?.name}&rdquo; akan dihapus permanen
              dari basis data dan langsung hilang dari halaman kategori publik.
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
              {deleting ? "Menghapus..." : "Hapus Topik"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
