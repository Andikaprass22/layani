import type { Metadata } from "next";
import { Suspense } from "react";
import { DirectoryExplorer } from "@/components/public/DirectoryExplorer";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveCategories } from "@/lib/dal/categories";
import { getActiveInstitutions } from "@/lib/dal/directory";

export const metadata: Metadata = {
  title: "Direktori Instansi — LAYANI Lombok Timur",
  description:
    "Direktori lembaga dan kanal resmi layanan publik di Kabupaten Lombok Timur.",
};

function DirectorySkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-10 w-80 max-w-full" />
      <Skeleton className="h-10 w-full max-w-md" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    </div>
  );
}

async function DirectoryContent() {
  const [institutions, categories] = await Promise.all([
    getActiveInstitutions(),
    getActiveCategories(),
  ]);

  return (
    <DirectoryExplorer
      institutions={institutions.map((inst) => ({
        id: inst.id,
        name: inst.name,
        description: inst.description,
        website: inst.website,
        address: inst.address,
        phone: inst.phone,
        email: inst.email,
        sourceUrl: inst.sourceUrl,
        lastCheckedAt: inst.lastCheckedAt.toISOString(),
        categoryName: inst.category.name,
        categorySlug: inst.category.slug,
      }))}
      categories={categories.map((c) => ({
        slug: c.slug,
        name: c.name,
      }))}
    />
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<DirectorySkeleton />}>
      <DirectoryContent />
    </Suspense>
  );
}
