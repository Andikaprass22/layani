import { Suspense } from "react";
import { CategoriesCrudPanel } from "@/components/admin/CategoriesCrudPanel";
import { ServiceTopicsCrudPanel } from "@/components/admin/ServiceTopicsCrudPanel";
import { SuggestedQuestionsCrudPanel } from "@/components/admin/SuggestedQuestionsCrudPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getAllCategoriesAdmin,
  getAllServiceTopicsAdmin,
} from "@/lib/dal/categories";
import { getAllInstitutionsAdmin } from "@/lib/dal/directory";
import { getAllSuggestedQuestionsAdmin } from "@/lib/dal/questions";

function CategoriesManagementSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-80 max-w-full" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

async function CategoriesManagementContent() {
  const [categories, topics, questions, institutions] = await Promise.all([
    getAllCategoriesAdmin(),
    getAllServiceTopicsAdmin(),
    getAllSuggestedQuestionsAdmin(),
    getAllInstitutionsAdmin(),
  ]);

  const categoryOptions = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
  }));

  const institutionOptions = institutions.map((inst) => ({
    id: inst.id,
    name: inst.name,
  }));

  return (
    <Tabs defaultValue="categories" className="space-y-6">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="categories">
          Kategori ({categories.length})
        </TabsTrigger>
        <TabsTrigger value="topics">
          Topik Layanan ({topics.length})
        </TabsTrigger>
        <TabsTrigger value="questions">
          Pertanyaan Populer ({questions.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="categories">
        <CategoriesCrudPanel categories={categories} />
      </TabsContent>

      <TabsContent value="topics">
        <ServiceTopicsCrudPanel
          topics={topics}
          categories={categoryOptions}
          institutions={institutionOptions}
        />
      </TabsContent>

      <TabsContent value="questions">
        <SuggestedQuestionsCrudPanel
          questions={questions}
          categories={categoryOptions}
        />
      </TabsContent>
    </Tabs>
  );
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5 space-y-1">
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
          Kategori, Topik & Pertanyaan Populer
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola seluruh kategori layanan, topik layanan, dan saran pertanyaan
          publik secara dinamis dari basis data.
        </p>
      </div>

      <Suspense fallback={<CategoriesManagementSkeleton />}>
        <CategoriesManagementContent />
      </Suspense>
    </div>
  );
}
