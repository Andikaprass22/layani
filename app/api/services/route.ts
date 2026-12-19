import { NextRequest, NextResponse } from "next/server";
import { getActiveCategories, getCategoryBySlug } from "@/lib/dal/categories";

export async function GET(req: NextRequest) {
  const categorySlug = req.nextUrl.searchParams.get("category")?.trim();
  const query = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

  try {
    if (categorySlug) {
      const category = await getCategoryBySlug(categorySlug);
      if (!category) {
        return NextResponse.json(
          { error: "Kategori layanan tidak ditemukan." },
          { status: 404 },
        );
      }

      const topics = query
        ? category.serviceTopics.filter(
            (topic) =>
              topic.name.toLowerCase().includes(query) ||
              topic.description.toLowerCase().includes(query),
          )
        : category.serviceTopics;

      const documents = query
        ? category.documents.filter((doc) =>
            doc.title.toLowerCase().includes(query),
          )
        : category.documents;

      console.log("[api/services] Filtered category data:", {
        categorySlug,
        topicCount: topics.length,
        documentCount: documents.length,
      });

      return NextResponse.json(
        {
          category: {
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
          },
          serviceTopics: topics,
          documents,
          suggestedQuestions: category.suggestedQuestions,
        },
        { status: 200 },
      );
    }

    const categories = await getActiveCategories();
    const allTopics = categories.flatMap((cat) =>
      cat.serviceTopics.map((topic) => ({
        ...topic,
        categoryName: cat.name,
        categorySlug: cat.slug,
      })),
    );
    const filteredTopics = query
      ? allTopics.filter(
          (topic) =>
            topic.name.toLowerCase().includes(query) ||
            topic.description.toLowerCase().includes(query),
        )
      : allTopics;

    console.log("[api/services] Returned topics:", filteredTopics.length);
    return NextResponse.json({ serviceTopics: filteredTopics }, { status: 200 });
  } catch (err) {
    console.error("[api/services] Failed:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar layanan." },
      { status: 500 },
    );
  }
}
