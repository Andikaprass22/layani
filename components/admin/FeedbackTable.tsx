"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MessageSquareWarning, Trash2 } from "lucide-react";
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
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { deleteFeedbackAction } from "@/lib/actions/feedback";

export type FeedbackTypeValue =
  | "HELPFUL"
  | "NOT_HELPFUL"
  | "INACCURATE"
  | "OUTDATED";

export type AdminFeedbackRow = {
  id: string;
  documentId: string | null;
  feedbackType: FeedbackTypeValue;
  message: string | null;
  createdAt: string;
  document: { id: string; title: string } | null;
};

function formatDateTimeId(isoValue: string): string {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return isoValue;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function feedbackTypeLabel(type: FeedbackTypeValue): string {
  switch (type) {
    case "HELPFUL":
      return "Membantu";
    case "NOT_HELPFUL":
      return "Kurang Membantu";
    case "INACCURATE":
      return "Kurang Akurat";
    case "OUTDATED":
      return "Kedaluwarsa";
  }
}

function feedbackBadgeVariant(
  type: FeedbackTypeValue,
): "secondary" | "outline" | "destructive" {
  if (type === "HELPFUL") return "secondary";
  if (type === "INACCURATE" || type === "OUTDATED") return "destructive";
  return "outline";
}

export function FeedbackTable({
  feedbackList,
}: {
  feedbackList: AdminFeedbackRow[];
}) {
  const router = useRouter();
  const [filterType, setFilterType] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminFeedbackRow | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (filterType === "all") return feedbackList;
    return feedbackList.filter((item) => item.feedbackType === filterType);
  }, [feedbackList, filterType]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const result = await deleteFeedbackAction(deleteTarget.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Umpan balik berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Gagal menghapus umpan balik.");
    } finally {
      setDeleting(false);
    }
  }

  if (feedbackList.length === 0) {
    return (
      <Alert className="bg-card">
        <MessageSquareWarning className="h-4 w-4" />
        <AlertTitle>Belum ada umpan balik masuk</AlertTitle>
        <AlertDescription>
          Umpan balik anonim yang dikirim warga dari halaman asisten akan
          tampil di sini tanpa data identitas atau transkrip percakapan.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Menampilkan {filtered.length} dari {feedbackList.length} umpan balik
          anonim.
        </p>

        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Filter jenis masukan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Jenis</SelectItem>
            <SelectItem value="HELPFUL">Membantu</SelectItem>
            <SelectItem value="NOT_HELPFUL">Kurang Membantu</SelectItem>
            <SelectItem value="INACCURATE">Kurang Akurat</SelectItem>
            <SelectItem value="OUTDATED">Kedaluwarsa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="md:hidden divide-y divide-border rounded-xl border border-border bg-card">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            Tidak ada umpan balik untuk filter yang dipilih.
          </div>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant={feedbackBadgeVariant(item.feedbackType)}>
                  {feedbackTypeLabel(item.feedbackType)}
                </Badge>
                <span className="font-mono tabular-nums text-xs text-muted-foreground">
                  {formatDateTimeId(item.createdAt)}
                </span>
              </div>
              <p className="text-sm text-foreground break-words">
                {item.message || "Tanpa catatan tambahan"}
              </p>
              {item.document && (
                <Link
                  href={`/admin/documents/${item.document.id}`}
                  className="block text-xs font-medium text-primary hover:underline break-words"
                >
                  Dokumen: {item.document.title}
                </Link>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full h-9 text-destructive hover:text-destructive"
                onClick={() => setDeleteTarget(item)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Umpan Balik
              </Button>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block rounded-xl border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 py-3">Jenis</TableHead>
              <TableHead className="px-4 py-3">Catatan Warga</TableHead>
              <TableHead className="px-4 py-3">Dokumen Terkait</TableHead>
              <TableHead className="px-4 py-3">Waktu</TableHead>
              <TableHead className="px-4 py-3 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="px-4 py-8 text-center whitespace-normal text-muted-foreground"
                >
                  Tidak ada umpan balik untuk filter yang dipilih.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                    <Badge variant={feedbackBadgeVariant(item.feedbackType)}>
                      {feedbackTypeLabel(item.feedbackType)}
                    </Badge>
                  </TableCell>
                  <TableCell className="min-w-[200px] max-w-md px-4 py-3.5 align-top whitespace-normal text-sm">
                    {item.message ? (
                      <p className="whitespace-pre-wrap break-words leading-relaxed">
                        {item.message}
                      </p>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Tanpa catatan tambahan
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="min-w-[180px] max-w-[240px] px-4 py-3.5 align-top whitespace-normal text-xs">
                    {item.document ? (
                      <Link
                        href={`/admin/documents/${item.document.id}`}
                        className="font-medium text-primary hover:underline line-clamp-2 break-words"
                      >
                        {item.document.title}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">
                        Tidak tertaut dokumen
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums text-xs text-muted-foreground whitespace-nowrap">
                    {formatDateTimeId(item.createdAt)}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 align-top text-right whitespace-nowrap">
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
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Umpan Balik?</AlertDialogTitle>
            <AlertDialogDescription>
              Entri umpan balik anonim ini akan dihapus permanen dan statistik
              dasbor akan diperbarui.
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
              {deleting ? "Menghapus..." : "Hapus Umpan Balik"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
