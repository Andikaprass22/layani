"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AdminNav } from "./AdminNav";
import { AdminLogoutButton } from "./AdminLogoutButton";

export function MobileAdminSidebar({ email }: { email: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden flex h-14 items-center justify-between border-b border-border/70 bg-card/95 px-4 sticky top-0 z-40 backdrop-blur">
      <div className="flex items-center gap-2.5">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Buka menu admin"
              className="-ml-2"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 flex flex-col">
            <SheetHeader className="border-b border-border px-6 py-4">
              <SheetTitle className="flex items-baseline gap-2 text-left">
                <span className="font-display text-lg font-semibold tracking-[-0.02em]">
                  LAYANI
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  Admin
                </span>
              </SheetTitle>
            </SheetHeader>
            <nav className="flex-1 px-4 py-5 overflow-y-auto">
              <AdminNav onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-auto border-t border-border p-4 space-y-3">
              <p className="text-xs font-medium text-muted-foreground px-2 truncate">
                {email}
              </p>
              <AdminLogoutButton />
            </div>
          </SheetContent>
        </Sheet>
        <span className="font-display font-semibold tracking-[-0.02em] text-foreground">
          LAYANI Admin
        </span>
      </div>

      <Link
        href="/"
        className="text-xs font-medium text-primary hover:underline"
      >
        Lihat Situs
      </Link>
    </div>
  );
}
