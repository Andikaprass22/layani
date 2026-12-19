"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type InstitutionItem = {
  id: string;
  name: string;
  description: string;
  website: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  sourceUrl: string;
  lastCheckedAt: string;
  categoryName: string;
  categorySlug: string;
};

type CategoryOption = {
  slug: string;
  name: string;
};

function formatDateId(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function DirectoryExplorer({
  institutions,
  categories,
}: {
  institutions: InstitutionItem[];
  categories: CategoryOption[];
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return institutions.filter((inst) => {
      const matchesCategory =
        selectedCategory === "all" || inst.categorySlug === selectedCategory;
      const matchesSearch =
        !needle ||
        inst.name.toLowerCase().includes(needle) ||
        inst.description.toLowerCase().includes(needle) ||
        (inst.address ?? "").toLowerCase().includes(needle);
      return matchesCategory && matchesSearch;
    });
  }, [institutions, search, selectedCategory]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-2.5 border-b border-border pb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl">
          Direktori Instansi & Kanal Layanan Publik
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base leading-relaxed">
          Daftar lembaga dan kanal resmi layanan publik di Kabupaten Lombok
          Timur beserta sumber informasi dan tanggal pengecekan terakhir.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama instansi, layanan, atau alamat..."
            aria-label="Cari instansi di direktori"
            className="pl-10 bg-card border-input text-base sm:text-sm"
          />
        </div>

        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-64 bg-card">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.slug} value={cat.slug}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Alert className="bg-card">
          <Building2 className="h-4 w-4" />
          <AlertTitle>
            {institutions.length === 0
              ? "Direktori instansi belum terisi"
              : "Instansi tidak ditemukan"}
          </AlertTitle>
          <AlertDescription>
            {institutions.length === 0
              ? "LAYANI hanya menampilkan data instansi, alamat, dan kontak resmi yang sudah diverifikasi oleh pengelola."
              : "Coba ubah kata kunci pencarian atau pilih kategori lain."}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid grid-cols-1 border-t border-border md:grid-cols-2 md:gap-x-10">
          {filtered.map((inst) => (
            <article
              key={inst.id}
              className="flex flex-col justify-between border-b border-border py-6 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-display text-lg font-medium text-foreground">
                    {inst.name}
                  </h2>
                  <Badge variant="outline" className="font-normal">
                    {inst.categoryName}
                  </Badge>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {inst.description}
                </p>

                <div className="space-y-1.5 text-xs text-foreground/85">
                  {inst.address && (
                    <p className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-primary" />
                      <span>{inst.address}</span>
                    </p>
                  )}
                  {inst.phone && (
                    <p className="flex items-center gap-2 font-mono tabular-nums">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{inst.phone}</span>
                    </p>
                  )}
                  {inst.email && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{inst.email}</span>
                    </p>
                  )}
                  {inst.website && (
                    <p className="flex min-w-0 items-center gap-2">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <a
                        href={inst.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-0 flex-1 text-primary hover:underline truncate"
                      >
                        {inst.website}
                      </a>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px]">
                  <Calendar className="h-3 w-3" />
                  Diperiksa: {formatDateId(inst.lastCheckedAt)}
                </span>
                <a
                  href={inst.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  Sumber verifikasi
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
