"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  ChevronRight,
  GraduationCap,
  HeartPulse,
  Home,
  IdCard,
  Info,
  Menu,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Kategori Layanan", href: "/layanan/administrasi" },
  { label: "Direktori", href: "/direktori" },
  { label: "Tentang", href: "/tentang" },
];

const MOBILE_PRIMARY_ITEMS = [
  {
    label: "Beranda",
    description: "Pencarian cepat & ringkasan layanan",
    href: "/",
    icon: Home,
  },
  {
    label: "Direktori Instansi",
    description: "Daftar lembaga & kanal resmi Lombok Timur",
    href: "/direktori",
    icon: Building2,
  },
  {
    label: "Tentang & Privasi",
    description: "Cara kerja AI bersumber & penafian",
    href: "/tentang",
    icon: Info,
  },
];

const MOBILE_CATEGORY_ITEMS = [
  {
    label: "Administrasi Kependudukan",
    description: "KTP-el, Kartu Keluarga, Akta, KIA, IKD",
    href: "/layanan/administrasi",
    icon: IdCard,
  },
  {
    label: "Kesehatan",
    description: "BPJS / JKN, UHC, Puskesmas, RSUD",
    href: "/layanan/kesehatan",
    icon: HeartPulse,
  },
  {
    label: "Pendidikan",
    description: "SPMB, jalur pendaftaran, PIP & sekolah",
    href: "/layanan/pendidikan",
    icon: GraduationCap,
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const isHome = pathname === "/";
  const isOverlayHeader = isHome && !isScrolled;
  const showMobileLauncher = pathname !== "/assistant";

  useEffect(() => {
    if (!isHome) return;

    let frameId = 0;
    const syncScroll = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 24);
      });
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", syncScroll);
    };
  }, [isHome]);

  return (
    <>
      <header
        className={cn(
          "top-0 z-40 w-full transition-[background-color,border-color,backdrop-filter,box-shadow] duration-300",
          isHome ? "fixed inset-x-0" : "sticky",
          isOverlayHeader
            ? "border-b border-transparent bg-transparent"
            : "border-b border-border bg-background/95 backdrop-blur-xs",
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-6 lg:gap-7 xl:gap-32">
            <Link
              href="/"
              className="group flex shrink-0 items-baseline gap-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              <span className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                LAYANI
              </span>
            </Link>

            {isOverlayHeader && (
              <nav
                aria-label="Navigasi utama"
                className="hidden md:flex items-center gap-4 lg:gap-5 xl:gap-7"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : item.href.startsWith("/layanan")
                        ? pathname.startsWith("/layanan")
                        : pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative whitespace-nowrap py-1 text-[13px] xl:text-sm transition-colors",
                        isActive
                          ? "font-medium text-foreground after:absolute after:inset-x-0 after:-bottom-[1px] after:h-[1.5px] after:bg-primary"
                          : "text-foreground/75 hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          {!isOverlayHeader && (
            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-5 lg:gap-7"
            >
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : item.href.startsWith("/layanan")
                      ? pathname.startsWith("/layanan")
                      : pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative whitespace-nowrap py-1 text-sm transition-colors",
                      isActive
                        ? "font-medium text-foreground after:absolute after:inset-x-0 after:-bottom-[1px] after:h-[1.5px] after:bg-primary"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="hidden md:flex shrink-0 items-center">
            <Button
              asChild
              size="sm"
              variant={pathname === "/assistant" ? "secondary" : "default"}
              className={cn(
                "h-9 rounded-full px-4 text-xs font-medium tracking-wide transition-colors duration-300",
                isOverlayHeader &&
                  "lg:bg-card lg:text-primary lg:shadow-sm lg:hover:bg-card/90",
              )}
            >
              <Link href="/assistant">
                Tanya LAYANI
                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="flex items-center md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Buka menu navigasi"
                  className="h-10 w-10 rounded-lg border border-border/70 bg-card text-foreground"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[min(86vw,340px)] bg-background p-0 flex flex-col gap-0"
              >
                <SheetHeader className="border-b border-border px-5 py-4 pr-12 text-left">
                  <SheetTitle className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                    LAYANI
                  </SheetTitle>
                  <SheetDescription className="text-xs text-muted-foreground">
                    Asisten Layanan Publik Lombok Timur
                  </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                  <nav aria-label="Menu utama seluler" className="space-y-1.5">
                    <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Menu Utama
                    </p>
                    {MOBILE_PRIMARY_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex min-h-[48px] items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors",
                            isActive
                              ? "bg-secondary/75 text-primary"
                              : "text-foreground hover:bg-muted/70",
                          )}
                        >
                          <span className="flex items-start gap-3 min-w-0">
                            <Icon
                              className={cn(
                                "mt-0.5 h-4 w-4 shrink-0",
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground",
                              )}
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium leading-snug">
                                {item.label}
                              </span>
                              <span className="block text-xs text-muted-foreground leading-snug">
                                {item.description}
                              </span>
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      );
                    })}
                  </nav>

                  <nav
                    aria-label="Kategori layanan seluler"
                    className="space-y-1.5 border-t border-border pt-5"
                  >
                    <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Kategori Layanan
                    </p>
                    {MOBILE_CATEGORY_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex min-h-[48px] items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors",
                            isActive
                              ? "bg-secondary/75 text-primary"
                              : "text-foreground hover:bg-muted/70",
                          )}
                        >
                          <span className="flex items-start gap-3 min-w-0">
                            <Icon
                              className={cn(
                                "mt-0.5 h-4 w-4 shrink-0",
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground",
                              )}
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium leading-snug">
                                {item.label}
                              </span>
                              <span className="block text-xs text-muted-foreground leading-snug">
                                {item.description}
                              </span>
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="border-t border-border bg-muted/40 px-5 py-4 space-y-2.5">
                  <Button
                    asChild
                    className="w-full h-11 rounded-xl text-sm font-medium"
                  >
                    <Link href="/assistant" onClick={() => setOpen(false)}>
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Mulai Chat Tanya LAYANI
                    </Link>
                  </Button>
                  <p className="text-center text-[11px] text-muted-foreground">
                    Gratis tanpa akun · Percakapan bersifat sementara
                  </p>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {showMobileLauncher && (
        <Link
          href="/assistant"
          aria-label="Buka chat Tanya LAYANI"
          className="fixed bottom-5 right-4 z-40 inline-flex h-12 items-center gap-2.5 rounded-full bg-primary pl-3.5 pr-4 text-sm font-medium text-primary-foreground shadow-[0_10px_28px_-6px_rgba(18,54,48,0.45)] ring-1 ring-primary-foreground/15 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:hidden"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground/15">
            <MessageCircle className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-primary bg-emerald-400" />
          </span>
          <span>Tanya LAYANI</span>
        </Link>
      )}
    </>
  );
}
