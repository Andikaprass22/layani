import { NextResponse } from "next/server";
import { getActiveCategories } from "@/lib/dal/categories";

export async function GET() {
  try {
    const categories = await getActiveCategories();
    console.log("[api/categories] Returned categories:", categories.length);
    return NextResponse.json({ categories }, { status: 200 });
  } catch (err) {
    console.error("[api/categories] Failed:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar kategori layanan." },
      { status: 500 },
    );
  }
}
