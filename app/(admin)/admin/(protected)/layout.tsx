import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdminSession } from "@/lib/auth-guard";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { MobileAdminSidebar } from "@/components/admin/MobileAdminSidebar";
import { Skeleton } from "@/components/ui/skeleton";

function AdminShellFallback() {
  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      <Skeleton className="h-10 w-56" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    </div>
  );
}

async function AdminSessionGate({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background overflow-x-clip md:flex-row">
      <aside className="hidden md:flex flex-col w-64 border-r border-border fixed inset-y-0 left-0 z-50 bg-sidebar">
        <div className="flex h-16 items-center justify-between px-6 border-b border-border">
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="font-display font-semibold tracking-[-0.02em] text-lg text-foreground">
              LAYANI
            </span>
            <span className="text-xs text-muted-foreground">Admin</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-5 overflow-y-auto">
          <AdminNav />
        </nav>

        <div className="mt-auto border-t border-border/60 p-4 space-y-3">
          <Link
            href="/"
            className="block px-3 text-xs font-medium text-primary hover:underline"
          >
            Buka Halaman Publik
          </Link>
          <p className="text-xs font-medium text-muted-foreground px-3 truncate">
            {session.user.email}
          </p>
          <AdminLogoutButton />
        </div>
      </aside>

      <main className="flex-1 min-w-0 w-full md:pl-64">
        <MobileAdminSidebar email={session.user.email} />
        <div className="mx-auto max-w-6xl p-4 sm:p-6 md:p-8 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<AdminShellFallback />}>
      <AdminSessionGate>{children}</AdminSessionGate>
    </Suspense>
  );
}
