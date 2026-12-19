"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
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
  createInstitutionAction,
  deleteInstitutionAction,
  updateInstitutionAction,
} from "@/lib/actions/directory";

export type InstitutionStatusValue = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export type AdminInstitutionRow = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  website: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  sourceUrl: string;
  lastCheckedAt: string;
  status: InstitutionStatusValue;
  category: { id: string; name: string; slug: string };
  _count: { documents: number; serviceTopics: number };
};

type CategoryOption = {
  id: string;
  name: string;
};

function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

function toDateInputValue(isoValue: string): string {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return todayInputValue();
  return parsed.toISOString().slice(0, 10);
}

function formatDateId(isoValue: string): string {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return isoValue;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function statusBadgeVariant(
  status: InstitutionStatusValue,
): "secondary" | "outline" | "destructive" {
  if (status === "ACTIVE") return "secondary";
  if (status === "ARCHIVED") return "destructive";
  return "outline";
}

function statusLabel(status: InstitutionStatusValue): string {
  if (status === "ACTIVE") return "Aktif";
  if (status === "INACTIVE") return "Nonaktif";
  return "Diarsipkan";
}

export function DirectoryCrudPanel({
  institutions,
  categories,
}: {
  institutions: AdminInstitutionRow[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminInstitutionRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminInstitutionRow | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [lastCheckedAt, setLastCheckedAt] = useState(todayInputValue());
  const [status, setStatus] = useState<InstitutionStatusValue>("ACTIVE");

  const filteredInstitutions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return institutions.filter((inst) => {
      if (filterCategory !== "all" && inst.categoryId !== filterCategory) {
        return false;
      }
      if (filterStatus !== "all" && inst.status !== filterStatus) {
        return false;
      }
      if (
        needle &&
        !inst.name.toLowerCase().includes(needle) &&
        !inst.description.toLowerCase().includes(needle) &&
        !(inst.address ?? "").toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [institutions, searchQuery, filterCategory, filterStatus]);

  function openCreateDialog() {
    setEditing(null);
    setCategoryId(
      filterCategory !== "all" ? filterCategory : (categories[0]?.id ?? ""),
    );
    setName("");
    setDescription("");
    setWebsite("");
    setAddress("");
    setPhone("");
    setEmail("");
    setSourceUrl("");
    setLastCheckedAt(todayInputValue());
    setStatus("ACTIVE");
    setDialogOpen(true);
  }

  function openEditDialog(row: AdminInstitutionRow) {
    setEditing(row);
    setCategoryId(row.categoryId);
    setName(row.name);
    setDescription(row.description);
    setWebsite(row.website ?? "");
    setAddress(row.address ?? "");
    setPhone(row.phone ?? "");
    setEmail(row.email ?? "");
    setSourceUrl(row.sourceUrl);
    setLastCheckedAt(toDateInputValue(row.lastCheckedAt));
    setStatus(row.status);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        categoryId,
        name,
        description,
        website: website.trim() || "",
        address: address.trim() || "",
        phone: phone.trim() || "",
        email: email.trim() || "",
        sourceUrl,
        lastCheckedAt,
        status,
      };

      const result = editing
        ? await updateInstitutionAction({ id: editing.id, ...payload })
        : await createInstitutionAction(payload);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(
        editing
          ? "Entri direktori instansi berhasil diperbarui."
          : "Instansi baru berhasil ditambahkan ke direktori.",
      );
      setDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan data instansi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const result = await deleteInstitutionAction(deleteTarget.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Instansi berhasil dihapus dari direktori.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghapus entri instansi.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama instansi atau alamat..."
              className="pl-9"
            />
          </div>

          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-52">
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

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="ACTIVE">Aktif</SelectItem>
              <SelectItem value="INACTIVE">Nonaktif</SelectItem>
              <SelectItem value="ARCHIVED">Diarsipkan</SelectItem>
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
          Tambah Instansi
        </Button>
      </div>

      <div className="md:hidden divide-y divide-border rounded-xl border border-border bg-card">
        {filteredInstitutions.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Belum ada entri instansi yang sesuai dengan filter.
          </div>
        ) : (
          filteredInstitutions.map((inst) => (
            <div key={inst.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium text-foreground leading-snug break-words">
                    {inst.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {inst.category.name}
                  </p>
                </div>
                <Badge variant={statusBadgeVariant(inst.status)}>
                  {statusLabel(inst.status)}
                </Badge>
              </div>

              {(inst.phone || inst.email || inst.address) && (
                <div className="space-y-0.5 text-xs text-muted-foreground break-words">
                  {inst.phone && (
                    <div className="font-mono tabular-nums text-foreground/85">
                      {inst.phone}
                    </div>
                  )}
                  {inst.email && <div>{inst.email}</div>}
                  {inst.address && <div>{inst.address}</div>}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <a
                  href={inst.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  Sumber
                  <ExternalLink className="h-3 w-3" />
                </a>
                {inst.website && (
                  <a
                    href={inst.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Situs Resmi
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <span className="font-mono tabular-nums text-muted-foreground">
                  {formatDateId(inst.lastCheckedAt)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9"
                  onClick={() => openEditDialog(inst)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Ubah
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(inst)}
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
              <TableHead className="px-4 py-3">Instansi & Sumber</TableHead>
              <TableHead className="px-4 py-3">Kategori</TableHead>
              <TableHead className="px-4 py-3">Kontak Terverifikasi</TableHead>
              <TableHead className="px-4 py-3">Diperiksa</TableHead>
              <TableHead className="px-4 py-3">Relasi</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInstitutions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="px-4 py-8 text-center whitespace-normal text-muted-foreground"
                >
                  Belum ada entri instansi yang sesuai dengan filter.
                </TableCell>
              </TableRow>
            ) : (
              filteredInstitutions.map((inst) => (
                <TableRow key={inst.id}>
                  <TableCell className="min-w-[220px] max-w-[280px] px-4 py-3.5 align-top whitespace-normal">
                    <div className="font-medium leading-snug text-foreground break-words">
                      {inst.name}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
                      <a
                        href={inst.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        Sumber
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      {inst.website && (
                        <a
                          href={inst.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                        >
                          Situs Resmi
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="min-w-[140px] max-w-[180px] px-4 py-3.5 align-top whitespace-normal text-sm text-foreground/85 leading-snug">
                    {inst.category.name}
                  </TableCell>
                  <TableCell className="min-w-[180px] max-w-[240px] px-4 py-3.5 align-top whitespace-normal text-xs text-muted-foreground leading-relaxed">
                    {inst.phone || inst.email || inst.address ? (
                      <div className="space-y-1 break-words">
                        {inst.phone && (
                          <div className="font-mono tabular-nums text-foreground/85">
                            {inst.phone}
                          </div>
                        )}
                        {inst.email && <div>{inst.email}</div>}
                        {inst.address && <div>{inst.address}</div>}
                      </div>
                    ) : (
                      <span>Hanya rujukan situs/sumber</span>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums text-xs text-muted-foreground whitespace-nowrap">
                    {formatDateId(inst.lastCheckedAt)}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums text-xs text-muted-foreground whitespace-nowrap">
                    {inst._count.documents} dok · {inst._count.serviceTopics}{" "}
                    topik
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                    <Badge variant={statusBadgeVariant(inst.status)}>
                      {statusLabel(inst.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(inst)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(inst)}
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
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Ubah Data Instansi" : "Tambah Instansi Direktori"}
            </DialogTitle>
            <DialogDescription>
              Hanya masukkan kontak, situs resmi, dan alamat yang benar-benar
              terverifikasi dari sumber resmi.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Kategori Layanan</FieldLabel>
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
                  <FieldLabel>Status Publikasi</FieldLabel>
                  <Select
                    value={status}
                    onValueChange={(value) =>
                      setStatus(value as InstitutionStatusValue)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Aktif (Publik)</SelectItem>
                      <SelectItem value="INACTIVE">Nonaktif</SelectItem>
                      <SelectItem value="ARCHIVED">Diarsipkan</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="inst-name">Nama Instansi / Kanal</FieldLabel>
                <Input
                  id="inst-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Dinas Dukcapil Kabupaten Lombok Timur"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="inst-desc">Deskripsi Layanan</FieldLabel>
                <Textarea
                  id="inst-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ringkasan peran instansi dan jenis layanan yang ditangani."
                  required
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="inst-source">
                    URL Sumber Informasi (Wajib)
                  </FieldLabel>
                  <Input
                    id="inst-source"
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="https://..."
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="inst-checked">
                    Tanggal Diperiksa (Wajib)
                  </FieldLabel>
                  <Input
                    id="inst-checked"
                    type="date"
                    value={lastCheckedAt}
                    onChange={(e) => setLastCheckedAt(e.target.value)}
                    required
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="inst-website">
                  Situs Web Resmi (Opsional)
                </FieldLabel>
                <Input
                  id="inst-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="inst-phone">
                    Telepon Resmi (Opsional)
                  </FieldLabel>
                  <Input
                    id="inst-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Kosongkan jika belum terverifikasi"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="inst-email">
                    Email Resmi (Opsional)
                  </FieldLabel>
                  <Input
                    id="inst-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Kosongkan jika belum terverifikasi"
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="inst-address">
                  Alamat Terverifikasi (Opsional)
                </FieldLabel>
                <Textarea
                  id="inst-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Kosongkan jika tidak tercantum di sumber resmi"
                />
              </Field>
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
                {editing ? "Simpan Perubahan" : "Simpan Instansi"}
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
            <AlertDialogTitle>Hapus Entri Instansi?</AlertDialogTitle>
            <AlertDialogDescription>
              Instansi &ldquo;{deleteTarget?.name}&rdquo; akan dihapus permanen
              dari direktori. Dokumen dan topik layanan yang pernah tertaut akan
              otomatis dilepaskan tautannya tanpa terhapus.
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
              {deleting ? "Menghapus..." : "Hapus Instansi"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
