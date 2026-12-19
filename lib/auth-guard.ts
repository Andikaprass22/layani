import { headers } from "next/headers";
import { auth, type Session } from "@/lib/auth";

export async function getAdminSession(): Promise<Session | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  if (session.user.role !== "admin") {
    console.log("[auth-guard] Non-admin session rejected for user:", session.user.id);
    return null;
  }

  return session;
}

export async function requireAdminSession(): Promise<Session> {
  const session = await getAdminSession();
  if (!session) {
    console.log("[auth-guard] Unauthorized admin access attempt blocked.");
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return session;
}
