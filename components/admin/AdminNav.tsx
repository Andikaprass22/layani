"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  FileText,
  FolderTree,
  LayoutDashboard,
  MessageSquareWarning,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { name: "Dasbor", href: "/admin", icon: LayoutDashboard },
  { name: "Dokumen Sumber", href: "/admin/documents", icon: FileText },
  { name: "Direktori Instansi", href: "/admin/directory", icon: Building2 },
  {
    name: "Kategori & Pertanyaan",
    href: "/admin/categories",
    icon: FolderTree,
  },
  {
    name: "Umpan Balik",
    href: "/admin/feedback",
    icon: MessageSquareWarning,
  },
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-1">
      {ADMIN_LINKS.map((link) => {
        const Icon = link.icon;
        const isActive =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.name}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-secondary text-secondary-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            />
            {link.name}
          </Link>
        );
      })}
    </div>
  );
}
