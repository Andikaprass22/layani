import Link from "next/link";
import { Suspense } from "react";
import { FilePlus2, FileText } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminDocuments } from "@/lib/dal/documents";

function formatDateId(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function DocumentsTableFallback() {
  return <Skeleton className="h-64 w-full rounded-xl" />;
}

async function DocumentsTableContent() {
  const docs = await getAdminDocuments();

  if (docs.length === 0) {
    return (
      <Alert className="bg-card">
        <FileText className="h-4 w-4" />
        <AlertTitle>Belum ada dokumen sumber</AlertTitle>
        <AlertDescription>
          Tambahkan dokumen PDF, DOCX, TXT, atau tautan URL resmi untuk mulai
          mengisi basis pengetahuan LAYANI.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <div className="md:hidden divide-y divide-border rounded-xl border border-border bg-card">
        {docs.map((doc) => (
          <div key={doc.id} className="p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-medium text-foreground leading-snug break-words">
                  {doc.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {doc.category.name}
                </p>
              </div>
              <Badge
                variant={
                  doc.verificationStatus === "ACTIVE" ? "secondary" : "outline"
                }
              >
                {doc.verificationStatus}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge
                variant={
                  doc.processingStatus === "FAILED" ? "destructive" : "outline"
                }
              >
                {doc.processingStatus}
              </Badge>
              <span className="font-mono tabular-nums">
                {doc._count.chunks} chunks
              </span>
              <span className="font-mono tabular-nums">
                Diperiksa: {formatDateId(doc.checkedAt)}
              </span>
            </div>
            <Button asChild variant="outline" size="sm" className="w-full h-9">
              <Link href={`/admin/documents/${doc.id}`}>Kelola Dokumen</Link>
            </Button>
          </div>
        ))}
      </div>

      <div className="hidden md:block rounded-xl border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 py-3">Judul Dokumen</TableHead>
              <TableHead className="px-4 py-3">Kategori</TableHead>
              <TableHead className="px-4 py-3">Verifikasi</TableHead>
              <TableHead className="px-4 py-3">Pemrosesan</TableHead>
              <TableHead className="px-4 py-3">Chunks</TableHead>
              <TableHead className="px-4 py-3">Diperiksa</TableHead>
              <TableHead className="px-4 py-3 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {docs.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="min-w-[220px] max-w-[300px] px-4 py-3.5 align-top whitespace-normal font-medium leading-snug break-words">
                  {doc.title}
                </TableCell>
                <TableCell className="px-4 py-3.5 align-top whitespace-normal text-sm">
                  {doc.category.name}
                </TableCell>
                <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                  <Badge
                    variant={
                      doc.verificationStatus === "ACTIVE"
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {doc.verificationStatus}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-3.5 align-top whitespace-nowrap">
                  <Badge
                    variant={
                      doc.processingStatus === "FAILED"
                        ? "destructive"
                        : "outline"
                    }
                  >
                    {doc.processingStatus}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums text-xs">
                  {doc._count.chunks}
                </TableCell>
                <TableCell className="px-4 py-3.5 align-top font-mono tabular-nums text-muted-foreground text-xs whitespace-nowrap">
                  {formatDateId(doc.checkedAt)}
                </TableCell>
                <TableCell className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/documents/${doc.id}`}>Kelola</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

export default function AdminDocumentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
            Dokumen Sumber Pengetahuan
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola dokumen dasar maupun unggahan khusus baru, ekstraksi teks,
            serta status aktivasi.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/documents/new">
            <FilePlus2 className="mr-2 h-4 w-4" />
            Tambah Dokumen
          </Link>
        </Button>
      </div>

      <Suspense fallback={<DocumentsTableFallback />}>
        <DocumentsTableContent />
      </Suspense>
    </div>
  );
}
