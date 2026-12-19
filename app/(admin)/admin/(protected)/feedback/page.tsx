import { Suspense } from "react";
import { FeedbackTable } from "@/components/admin/FeedbackTable";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminFeedback } from "@/lib/dal/admin";

function FeedbackSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

async function FeedbackContent() {
  const feedbackList = await getAdminFeedback();

  return (
    <FeedbackTable
      feedbackList={feedbackList.map((item) => ({
        id: item.id,
        documentId: item.documentId,
        feedbackType: item.feedbackType,
        message: item.message,
        createdAt: item.createdAt.toISOString(),
        document: item.document,
      }))}
    />
  );
}

export default function AdminFeedbackPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5 space-y-1">
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
          Umpan Balik Warga
        </h1>
        <p className="text-sm text-muted-foreground">
          Tinjau dan hapus masukan anonim dari pengguna asisten tanpa menyimpan
          identitas pribadi atau transkrip obrolan.
        </p>
      </div>

      <Suspense fallback={<FeedbackSkeleton />}>
        <FeedbackContent />
      </Suspense>
    </div>
  );
}
