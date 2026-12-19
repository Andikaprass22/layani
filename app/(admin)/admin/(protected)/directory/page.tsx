import { Suspense } from "react";
import { DirectoryCrudPanel } from "@/components/admin/DirectoryCrudPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllCategoriesAdmin } from "@/lib/dal/categories";
import { getAllInstitutionsAdmin } from "@/lib/dal/directory";

function DirectoryManagementSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full max-w-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

async function DirectoryManagementContent() {
  const [institutions, categories] = await Promise.all([
    getAllInstitutionsAdmin(),
    getAllCategoriesAdmin(),
  ]);

  return (
    <DirectoryCrudPanel
      institutions={institutions.map((inst) => ({
        id: inst.id,
        categoryId: inst.categoryId,
        name: inst.name,
        description: inst.description,
        website: inst.website,
        address: inst.address,
        phone: inst.phone,
        email: inst.email,
        sourceUrl: inst.sourceUrl,
        lastCheckedAt: inst.lastCheckedAt.toISOString(),
        status: inst.status,
        category: inst.category,
        _count: inst._count,
      }))}
      categories={categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
      }))}
    />
  );
}

export default function AdminDirectoryPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5 space-y-1">
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
          Direktori Instansi Layanan Publik
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola daftar instansi dan kanal resmi Kabupaten Lombok Timur yang
          tampil di halaman publik dan rujukan asisten.
        </p>
      </div>

      <Suspense fallback={<DirectoryManagementSkeleton />}>
        <DirectoryManagementContent />
      </Suspense>
    </div>
  );
}
