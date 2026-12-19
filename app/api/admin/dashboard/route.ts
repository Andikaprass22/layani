import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth-guard";
import { getAdminDashboardStats } from "@/lib/dal/admin";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stats = await getAdminDashboardStats();
  console.log("[api/admin/dashboard] Returned real DB stats");
  return NextResponse.json(stats, { status: 200 });
}
