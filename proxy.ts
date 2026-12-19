import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const allowedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_APP_URL,
].filter(Boolean) as string[];

const corsHeaders = {
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Credentials": "true",
};

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const origin = req.headers.get("origin") ?? "";
  const isAllowedOrigin = allowedOrigins.includes(origin);

  if (req.method === "OPTIONS" && path.startsWith("/api/")) {
    return NextResponse.json(
      {},
      {
        headers: {
          ...(isAllowedOrigin && { "Access-Control-Allow-Origin": origin }),
          ...corsHeaders,
        },
      },
    );
  }

  if (path === "/dashboard" || path.startsWith("/dashboard/")) {
    console.log("[proxy] Redirecting legacy dashboard path to /admin:", path);
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }

  if (path === "/upload" || path.startsWith("/upload/")) {
    console.log("[proxy] Redirecting legacy upload path to /admin/documents/new:", path);
    return NextResponse.redirect(new URL("/admin/documents/new", req.nextUrl));
  }

  if (path === "/login") {
    console.log("[proxy] Redirecting /login to /admin/login");
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  }

  const isAdminRoute = path === "/admin" || path.startsWith("/admin/");
  const isAdminLogin = path === "/admin/login";

  if (isAdminRoute && !isAdminLogin) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session || session.user.role !== "admin") {
      console.log("[proxy] Blocking unauthenticated/non-admin access to:", path);
      return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
    }
  }

  if (isAdminLogin) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (session && session.user.role === "admin") {
      return NextResponse.redirect(new URL("/admin", req.nextUrl));
    }
  }

  const response = NextResponse.next();

  if (path.startsWith("/api/") && isAllowedOrigin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
