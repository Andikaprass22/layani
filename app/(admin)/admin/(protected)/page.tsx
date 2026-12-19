import Link from "next/link";
import { Suspense } from "react";
import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminDashboardStats } from "@/lib/dal/admin";

function StatsFallback() {
  return <Skeleton className="h-52 w-full rounded-xl" />;
}

async function DashboardStatsGrid() {
  const stats = await getAdminDashboardStats();

  const metrics = [
    {
      label: "Total Dokumen",
      value: stats.totalDocuments,
      hint: "Seluruh dokumen sumber di basis data",
    },
    {
      label: "Dokumen Aktif",
      value: stats.activeDocuments,
      hint: "Dipakai oleh asisten AI LAYANI",
    },
    {
      label: "Menunggu Tinjauan",
      value: stats.pendingReviewDocuments,
      hint: "Status Draf atau Belum Terverifikasi",
    },
    {
      label: "Dokumen Kedaluwarsa",
      value: stats.outdatedDocuments,
      hint: "Perlu pembaruan atau penggantian",
    },
    {
      label: "Potongan Terindeks",
      value: stats.indexedChunks,
      hint: "Total chunk vektor pgvector",
    },
    {
      label: "Umpan Balik Diterima",
      value: stats.feedbackCount,
      hint: "Masukan anonim dari warga",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map((item) => (
        <div key={item.label} className="bg-card p-5 sm:p-6 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            {item.label}
          </p>
          <p className="font-display text-3xl font-medium tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
          <p className="text-xs text-muted-foreground">{item.hint}</p>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
            Dasbor Administrator LAYANI
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan statistik nyata basis pengetahuan, indeks pencarian, dan
            umpan balik warga.
          </p>
        </div>

        <Button asChild className="rounded-lg">
          <Link href="/admin/documents/new">
            <FilePlus2 className="mr-2 h-4 w-4" />
            Tambah Dokumen Khusus
          </Link>
        </Button>
      </div>

      <Suspense fallback={<StatsFallback />}>
        <DashboardStatsGrid />
      </Suspense>

      <div className="rounded-xl border border-border bg-secondary/35 p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-medium text-foreground">
            Pengelolaan Sumber Pengetahuan Khusus
          </h2>
          <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed">
            Basis pengetahuan umum untuk Administrasi Kependudukan, Kesehatan,
            dan Pendidikan disiapkan dari sumber publik resmi. Gunakan panel{" "}
            <strong className="font-medium text-foreground">
              Tambah Dokumen Khusus
            </strong>{" "}
            apabila terdapat aturan daerah terbaru, dokumen PDF/DOCX/TXT
            internal, atau informasi khusus yang belum tersedia di sumber umum.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm" className="bg-card">
            <Link href="/admin/documents">Kelola Dokumen</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="bg-card">
            <Link href="/admin/directory">Kelola Direktori Instansi</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="bg-card">
            <Link href="/admin/categories">
              Kelola Kategori & Pertanyaan
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
