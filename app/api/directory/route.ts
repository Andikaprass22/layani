import { NextRequest, NextResponse } from "next/server";
import { getActiveInstitutions } from "@/lib/dal/directory";

export async function GET(req: NextRequest) {
  const categorySlug = req.nextUrl.searchParams.get("category")?.trim() || undefined;
  const query = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

  try {
    const institutions = await getActiveInstitutions(categorySlug);
    const filtered = query
      ? institutions.filter(
          (inst) =>
            inst.name.toLowerCase().includes(query) ||
            inst.description.toLowerCase().includes(query) ||
            (inst.address ?? "").toLowerCase().includes(query),
        )
      : institutions;

    console.log("[api/directory] Returned institutions:", {
      categorySlug: categorySlug ?? "all",
      count: filtered.length,
    });

    return NextResponse.json({ institutions: filtered }, { status: 200 });
  } catch (err) {
    console.error("[api/directory] Failed:", err);
    return NextResponse.json(
      { error: "Gagal memuat direktori instansi." },
      { status: 500 },
    );
  }
}
