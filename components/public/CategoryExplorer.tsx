"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ExternalLink,
  FileText,
  Info,
  MessageSquareText,
  Search,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type TopicItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  institutionName: string | null;
};

type DocumentItem = {
  id: string;
  title: string;
  sourceUrl: string | null;
  fileUrl: string | null;
  publicationDate: string | null;
  checkedAt: string;
  institutionName: string | null;
};

type QuestionItem = {
  id: string;
  question: string;
};

function formatDateId(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function CategoryExplorer({
  categorySlug,
  categoryName,
  categoryDescription,
  topics,
  documents,
  suggestedQuestions,
}: {
  categorySlug: string;
  categoryName: string;
  categoryDescription: string;
  topics: TopicItem[];
  documents: DocumentItem[];
  suggestedQuestions: QuestionItem[];
}) {
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();

  const filteredTopics = useMemo(() => {
    if (!needle) return topics;
    return topics.filter(
      (t) =>
        t.name.toLowerCase().includes(needle) ||
        t.description.toLowerCase().includes(needle),
    );
  }, [topics, needle]);

  const filteredDocuments = useMemo(() => {
    if (!needle) return documents;
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(needle) ||
        (d.institutionName ?? "").toLowerCase().includes(needle),
    );
  }, [documents, needle]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl">
            {categoryName}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base leading-relaxed">
            {categoryDescription}
          </p>
        </div>

        <Button asChild size="lg" className="shrink-0 rounded-lg">
          <Link href={`/assistant?category=${encodeURIComponent(categorySlug)}`}>
            <MessageSquareText className="mr-2 h-4 w-4" />
            Tanya AI tentang {categoryName}
          </Link>
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Cari topik atau dokumen di ${categoryName}...`}
          aria-label={`Cari di kategori ${categoryName}`}
          className="pl-10 bg-card border-input text-base sm:text-sm"
        />
      </div>

      <section className="space-y-5">
        <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-foreground">
          Topik Layanan Tersedia
        </h2>

        {filteredTopics.length === 0 ? (
          <Alert className="bg-card">
            <Info className="h-4 w-4" />
            <AlertTitle>
              {topics.length === 0
                ? "Topik layanan belum ditambahkan"
                : "Tidak ada topik yang cocok"}
            </AlertTitle>
            <AlertDescription>
              {topics.length === 0
                ? "Daftar topik resmi pada kategori ini akan tampil setelah ditambahkan dan diverifikasi oleh pengelola LAYANI."
                : "Coba gunakan kata kunci pencarian lain atau ajukan pertanyaan langsung kepada asisten AI LAYANI."}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="grid grid-cols-1 border-t border-border md:grid-cols-2 lg:grid-cols-3 md:gap-x-8">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="flex flex-col justify-between border-b border-border py-5 space-y-3"
              >
                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-foreground">
                    {topic.name}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {topic.description}
                  </p>
                  {topic.institutionName && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>{topic.institutionName}</span>
                    </p>
                  )}
                </div>
                <Link
                  href={`/assistant?category=${encodeURIComponent(categorySlug)}&q=${encodeURIComponent(`Informasi tentang ${topic.name}`)}`}
                  className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                >
                  Tanyakan topik ini
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-foreground">
          Dokumen Sumber Resmi Terverifikasi
        </h2>

        {filteredDocuments.length === 0 ? (
          <Alert className="bg-card">
            <FileText className="h-4 w-4" />
            <AlertTitle>
              {documents.length === 0
                ? "Belum ada dokumen terverifikasi"
                : "Tidak ada dokumen yang sesuai pencarian"}
            </AlertTitle>
            <AlertDescription>
              {documents.length === 0
                ? "Basis pengetahuan untuk kategori ini belum memiliki dokumen aktif terverifikasi. Anda tetap dapat memeriksa direktori instansi resmi terkait."
                : "Ubah kata kunci pencarian Anda untuk melihat dokumen yang tersedia."}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="divide-y divide-border border-y border-border bg-card rounded-xl px-5">
            {filteredDocuments.map((doc) => {
              const linkUrl = doc.sourceUrl ?? doc.fileUrl;
              const checked = formatDateId(doc.checkedAt);
              const pub = formatDateId(doc.publicationDate);
              return (
                <div
                  key={doc.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {doc.title}
                      </h3>
                      <Badge variant="secondary" className="text-[11px] font-normal">
                        Aktif
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {doc.institutionName && (
                        <span>Instansi: {doc.institutionName}</span>
                      )}
                      {pub && (
                        <span className="font-mono tabular-nums text-[11px]">
                          Terbit: {pub}
                        </span>
                      )}
                      {checked && (
                        <span className="font-mono tabular-nums text-[11px]">
                          Diperiksa: {checked}
                        </span>
                      )}
                    </div>
                  </div>
                  {linkUrl && (
                    <a
                      href={linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Buka sumber
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {suggestedQuestions.length > 0 && documents.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-foreground">
            Pertanyaan yang Sering Diajukan
          </h2>
          <div className="grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-10">
            {suggestedQuestions.map((item) => (
              <Link
                key={item.id}
                href={`/assistant?category=${encodeURIComponent(categorySlug)}&q=${encodeURIComponent(item.question)}`}
                className="group flex items-center justify-between gap-3 border-b border-border py-3.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <span>{item.question}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
