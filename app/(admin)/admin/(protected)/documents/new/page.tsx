import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllCategoriesAdmin } from "@/lib/dal/categories";
import { getAllInstitutionsAdmin } from "@/lib/dal/directory";

async function NewDocumentFormWrapper() {
  const [categories, institutions] = await Promise.all([
    getAllCategoriesAdmin(),
    getAllInstitutionsAdmin(),
  ]);

  return (
    <DocumentForm
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      institutions={institutions.map((i) => ({ id: i.id, name: i.name }))}
    />
  );
}

export default function NewDocumentPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/documents">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Kembali
          </Link>
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Tambah Dokumen Sumber Baru
        </h1>
        <p className="text-sm text-muted-foreground">
          Unggah dokumen PDF/DOCX/TXT khusus atau masukkan tautan sumber resmi.
          Dokumen akan disimpan sebagai Draf sampai diproses dan diaktifkan.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <NewDocumentFormWrapper />
      </Suspense>
    </div>
  );
}
