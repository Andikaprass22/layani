import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { DocumentDetailPanel } from "@/components/admin/DocumentDetailPanel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllCategoriesAdmin } from "@/lib/dal/categories";
import { getAllInstitutionsAdmin } from "@/lib/dal/directory";
import { getAdminDocumentById } from "@/lib/dal/documents";

async function DocumentDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [doc, categories, institutions] = await Promise.all([
    getAdminDocumentById(id),
    getAllCategoriesAdmin(),
    getAllInstitutionsAdmin(),
  ]);

  if (!doc) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {doc.title}
        </h1>
        <p className="text-xs text-muted-foreground">
          Dibuat oleh {doc.createdBy.email} · Kategori {doc.category.name}
        </p>
      </div>

      <DocumentDetailPanel
        doc={{
          id: doc.id,
          title: doc.title,
          categoryId: doc.categoryId,
          institutionId: doc.institutionId,
          sourceType: doc.sourceType,
          sourceUrl: doc.sourceUrl,
          fileUrl: doc.fileUrl,
          fileName: doc.fileName,
          publicationDate: doc.publicationDate
            ? doc.publicationDate.toISOString()
            : null,
          effectiveDate: doc.effectiveDate
            ? doc.effectiveDate.toISOString()
            : null,
          checkedAt: doc.checkedAt.toISOString(),
          verificationStatus: doc.verificationStatus,
          processingStatus: doc.processingStatus,
          processingError: doc.processingError,
          extractedText: doc.extractedText,
          pageCount: doc.pageCount,
          version: doc.version,
          notes: doc.notes,
          chunkCount: doc._count.chunks,
        }}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        institutions={institutions.map((i) => ({ id: i.id, name: i.name }))}
      />
    </div>
  );
}

export default function AdminDocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/documents">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Kembali ke Daftar Dokumen
        </Link>
      </Button>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <DocumentDetailContent params={params} />
      </Suspense>
    </div>
  );
}
