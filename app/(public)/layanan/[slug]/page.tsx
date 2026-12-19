import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryExplorer } from "@/components/public/CategoryExplorer";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryBySlug } from "@/lib/dal/categories";

export function generateStaticParams() {
  return [
    { slug: "administrasi" },
    { slug: "kesehatan" },
    { slug: "pendidikan" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "Kategori Layanan — LAYANI" };
  }
  return {
    title: `${category.name} — LAYANI Lombok Timur`,
    description: category.description,
  };
}

function CategorySkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-5 w-96 max-w-full" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl" />
      </div>
    </div>
  );
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  return (
    <CategoryExplorer
      categorySlug={category.slug}
      categoryName={category.name}
      categoryDescription={category.description}
      topics={category.serviceTopics.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        description: t.description,
        institutionName: t.institution?.name ?? null,
      }))}
      documents={category.documents.map((d) => ({
        id: d.id,
        title: d.title,
        sourceUrl: d.sourceUrl,
        fileUrl: d.fileUrl,
        publicationDate: d.publicationDate
          ? d.publicationDate.toISOString()
          : null,
        checkedAt: d.checkedAt.toISOString(),
        institutionName: d.institution?.name ?? null,
      }))}
      suggestedQuestions={category.suggestedQuestions.map((q) => ({
        id: q.id,
        question: q.question,
      }))}
    />
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
