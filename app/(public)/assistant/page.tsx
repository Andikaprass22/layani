import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantClient } from "@/components/public/AssistantClient";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveCategories } from "@/lib/dal/categories";
import { getActiveSuggestedQuestions } from "@/lib/dal/questions";
import type { CategorySlug } from "@/lib/ai/rag";

export const metadata: Metadata = {
  title: "Tanya LAYANI — Asisten Informasi Layanan Publik",
  description:
    "Tanyakan prosedur administrasi kependudukan, kesehatan, dan pendidikan di Kabupaten Lombok Timur secara gratis tanpa login.",
};

const VALID_SLUGS = new Set<CategorySlug>([
  "administrasi",
  "kesehatan",
  "pendidikan",
]);

function AssistantSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
    </div>
  );
}

async function AssistantContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const [resolvedParams, categories, questions] = await Promise.all([
    searchParams,
    getActiveCategories(),
    getActiveSuggestedQuestions(),
  ]);

  const rawCategory = resolvedParams.category;
  const initialCategory =
    rawCategory && VALID_SLUGS.has(rawCategory as CategorySlug)
      ? (rawCategory as CategorySlug)
      : null;

  return (
    <AssistantClient
      initialQuestion={resolvedParams.q}
      initialCategory={initialCategory}
      categories={categories.map((cat) => ({
        slug: cat.slug,
        name: cat.name,
      }))}
      suggestedQuestions={questions.map((q) => ({
        id: q.id,
        question: q.question,
        categorySlug: q.category?.slug ?? null,
        categoryName: q.category?.name ?? null,
      }))}
    />
  );
}

export default function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense fallback={<AssistantSkeleton />}>
      <AssistantContent searchParams={searchParams} />
    </Suspense>
  );
}
