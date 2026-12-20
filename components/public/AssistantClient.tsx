"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as m from "motion/react-m";
import { AnimatePresence } from "motion/react";
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCheck,
  CheckSquare,
  Copy,
  ExternalLink,
  ListChecks,
  Lock,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { SourceCard, type SourceCitation } from "./SourceCard";
import { FeedbackWidget } from "./FeedbackWidget";
import type { CategorySlug, RagPipelineResult } from "@/lib/ai/rag";
import { cn } from "@/lib/utils";

type ChatMessage =
  | { id: string; role: "user"; content: string }
  | {
      id: string;
      role: "assistant";
      result: RagPipelineResult;
    };

type SuggestedQuestionItem = {
  id: string;
  question: string;
  categorySlug: string | null;
  categoryName: string | null;
};

type CategoryItem = {
  slug: string;
  name: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  administrasi: "Administrasi Kependudukan",
  kesehatan: "Kesehatan",
  pendidikan: "Pendidikan",
};

const DEFAULT_SAMPLE_PROMPTS: SuggestedQuestionItem[] = [
  {
    id: "default-adm",
    question: "Bagaimana cara mengurus KTP-el di Lombok Timur?",
    categorySlug: "administrasi",
    categoryName: "Administrasi Kependudukan",
  },
  {
    id: "default-kes",
    question: "Bagaimana cara mengecek status kepesertaan BPJS Kesehatan?",
    categorySlug: "kesehatan",
    categoryName: "Kesehatan",
  },
  {
    id: "default-pen",
    question: "Apa saja jalur pendaftaran murid baru (SPMB)?",
    categorySlug: "pendidikan",
    categoryName: "Pendidikan",
  },
];

function stripLeadingMarker(text: string): string {
  return text.trim().replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, "").trim();
}

function renderFormattedInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|__[^_]+__|(?<!\*)\*[^*\n]+\*(?!\*)|`[^`]+`)/g);
  return tokens.filter(Boolean).map((token, idx) => {
    if (
      (token.startsWith("**") && token.endsWith("**")) ||
      (token.startsWith("__") && token.endsWith("__"))
    ) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

function renderFormattedBlocks(text: string, className?: string): ReactNode {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return null;

  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className={cn("space-y-2.5", className)}>
      {paragraphs.map((block, pIdx) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        const isBulletList =
          lines.length > 0 && lines.every((line) => /^[-*•]\s+/.test(line));
        if (isBulletList) {
          return (
            <ul
              key={pIdx}
              className="list-disc space-y-1.5 pl-5 leading-relaxed"
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderFormattedInline(stripLeadingMarker(line))}
                </li>
              ))}
            </ul>
          );
        }

        const isNumberedList =
          lines.length > 0 && lines.every((line) => /^\d+[.)]\s+/.test(line));
        if (isNumberedList) {
          return (
            <ol
              key={pIdx}
              className="list-decimal space-y-1.5 pl-5 leading-relaxed marker:font-mono marker:text-xs marker:font-medium marker:text-primary"
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderFormattedInline(stripLeadingMarker(line))}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={pIdx} className="leading-relaxed">
            {lines.map((line, lIdx) => (
              <span key={lIdx}>
                {lIdx > 0 && <br />}
                {renderFormattedInline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function formatPlainAnswer(result: RagPipelineResult): string {
  if (result.status === "casual") {
    return result.answer.directAnswer;
  }

  const parts = [result.answer.directAnswer];
  if (result.answer.explanation) {
    parts.push("", result.answer.explanation);
  }
  if (result.answer.steps.length > 0) {
    parts.push(
      "",
      "Langkah-langkah:",
      ...result.answer.steps.map((s, idx) => `${idx + 1}. ${s}`),
    );
  }
  if (result.answer.checklist.length > 0) {
    parts.push(
      "",
      "Daftar Periksa:",
      ...result.answer.checklist.map((c) => `- [ ] ${c}`),
    );
  }
  if (result.sources.length > 0) {
    parts.push(
      "",
      "Sumber:",
      ...result.sources.map(
        (src) =>
          `- ${src.title}${src.institutionName ? ` (${src.institutionName})` : ""}${src.sourceUrl ? ` - ${src.sourceUrl}` : ""}`,
      ),
    );
  }
  return parts.join("\n");
}

export function AssistantClient({
  initialQuestion,
  initialCategory,
  suggestedQuestions,
  categories,
}: {
  initialQuestion?: string;
  initialCategory?: CategorySlug | null;
  suggestedQuestions: SuggestedQuestionItem[];
  categories: CategoryItem[];
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(initialQuestion ?? "");
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | null>(
    initialCategory ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestEpochRef = useRef(0);
  const messagesRef = useRef<ChatMessage[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const autoSubmittedRef = useRef(false);

  const quickPrompts =
    suggestedQuestions.length > 0 ? suggestedQuestions : DEFAULT_SAMPLE_PROMPTS;

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const submitQuestion = useCallback(
    async (rawQuestion: string, overrideCategory?: CategorySlug | null) => {
      const trimmed = rawQuestion.trim();
      if (trimmed.length < 1 || abortControllerRef.current) {
        if (trimmed.length < 1) {
          setErrorMsg("Tuliskan pesan terlebih dahulu.");
        }
        return;
      }

      setErrorMsg(null);
      const activeCategory =
        overrideCategory !== undefined ? overrideCategory : selectedCategory;

      const historyPayload = messagesRef.current.slice(-6).map((msg) => ({
        role: msg.role,
        content:
          msg.role === "user" ? msg.content : msg.result.answer.directAnswer,
      }));

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: trimmed,
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const epoch = requestEpochRef.current;

      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: trimmed,
            categorySlug: activeCategory,
            history: historyPayload,
          }),
          signal: controller.signal,
        });

        const data = await response.json();
        if (epoch !== requestEpochRef.current) {
          return;
        }

        if (!response.ok) {
          setErrorMsg(
            data.error ?? "Terjadi kendala saat memproses pertanyaan Anda.",
          );
          return;
        }

        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          result: data as RagPipelineResult,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        if (epoch !== requestEpochRef.current) {
          return;
        }
        if (err instanceof DOMException && err.name === "AbortError") {
          toast.info("Pembuatan jawaban dihentikan.");
        } else {
          setErrorMsg(
            "Tidak dapat terhubung ke server LAYANI. Periksa koneksi Anda lalu coba lagi.",
          );
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        if (epoch === requestEpochRef.current) {
          setLoading(false);
        }
      }
    },
    [selectedCategory],
  );

  useEffect(() => {
    if (
      initialQuestion &&
      initialQuestion.trim().length >= 1 &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      void submitQuestion(initialQuestion, initialCategory ?? null);
    }
  }, [initialQuestion, initialCategory, submitQuestion]);

  function handleStop() {
    abortControllerRef.current?.abort();
  }

  function handleClear() {
    requestEpochRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
    setMessages([]);
    setCheckedItems({});
    setErrorMsg(null);
  }

  async function handleCopy(id: string, result: RagPipelineResult) {
    try {
      await navigator.clipboard.writeText(formatPlainAnswer(result));
      setCopiedId(id);
      toast.success("Jawaban disalin ke papan klip.");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Gagal menyalin jawaban.");
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] min-h-0 w-full max-w-4xl flex-col overflow-hidden bg-background sm:border-x sm:border-border">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-secondary font-display text-sm font-semibold text-primary">
            L
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-600" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-semibold tracking-[-0.015em] text-foreground">
                LAYANI Asisten
              </h1>
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  title="Hapus filter kategori"
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/60 px-2 py-0.5 text-[11px] font-normal text-foreground hover:bg-secondary"
                >
                  <span className="truncate">
                    {categories.find((c) => c.slug === selectedCategory)?.name ??
                      CATEGORY_LABELS[selectedCategory] ??
                      selectedCategory}
                  </span>
                  <X className="h-3 w-3 shrink-0 text-muted-foreground" />
                </button>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {loading
                ? "Sedang menyusun jawaban..."
                : "Asisten Layanan Publik Lombok Timur"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-8 text-xs text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Hapus Chat
            </Button>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-center gap-2 border-b border-border bg-muted/60 px-4 py-1.5 text-[11px] text-muted-foreground">
        <Lock className="h-3 w-3 shrink-0" />
        <span className="truncate">
          Percakapan sementara di memori sesi. Jangan kirim NIK, nomor KK, atau
          kata sandi pribadi.
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-muted/35 px-4 py-5 sm:px-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-start gap-4 pt-2">
            <div className="max-w-[94%] sm:max-w-[82%] rounded-2xl rounded-tl-xs border border-border bg-card px-5 py-4 space-y-4">
              <div className="space-y-1.5">
                <p className="font-display text-lg font-medium tracking-[-0.015em] text-foreground">
                  Halo! Saya LAYANI, asisten informasi layanan publik Lombok
                  Timur.
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Silakan sapa atau tanyakan kebutuhan layanan publik seperti
                  mengobrol biasa, atau pilih salah satu topik awal di bawah
                  ini:
                </p>
              </div>
              <div className="divide-y divide-border border-y border-border">
                {quickPrompts.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const catSlug =
                        (item.categorySlug as CategorySlug | null) ?? null;
                      if (catSlug) setSelectedCategory(catSlug);
                      void submitQuestion(item.question, catSlug);
                    }}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                  >
                    <span className="leading-snug">{item.question}</span>
                    {item.categoryName && (
                      <span className="shrink-0 text-[11px] font-normal text-muted-foreground">
                        {item.categoryName}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              if (msg.role === "user") {
                return (
                  <m.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[82%] sm:max-w-[72%] break-words rounded-2xl rounded-tr-xs bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </p>
                      <div className="mt-1 flex justify-end">
                        <CheckCheck className="h-3.5 w-3.5 text-primary-foreground/80" />
                      </div>
                    </div>
                  </m.div>
                );
              }

              const { result } = msg;

              if (result.status === "casual") {
                return (
                  <m.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start"
                  >
                    <div className="max-w-[88%] sm:max-w-[75%] break-words rounded-2xl rounded-tl-xs border border-border bg-card px-4 py-3 text-sm text-foreground leading-relaxed">
                      {renderFormattedBlocks(result.answer.directAnswer)}
                    </div>
                  </m.div>
                );
              }

              const isInsufficient = result.status === "insufficient_evidence";

              return (
                <m.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="max-w-[94%] sm:max-w-[85%] break-words rounded-2xl rounded-tl-xs border border-border bg-card px-4 py-4 sm:px-5 space-y-4 text-sm leading-relaxed">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xs font-semibold text-primary">
                          LAYANI
                        </span>
                        <Badge
                          variant={isInsufficient ? "outline" : "secondary"}
                          className={cn(
                            "text-[11px] font-normal",
                            isInsufficient &&
                              "border-warning text-warning-foreground bg-warning/20",
                          )}
                        >
                          {isInsufficient
                            ? "Bukti Belum Mencukupi"
                            : "Sumber Terverifikasi"}
                        </Badge>
                        {result.detectedCategory && (
                          <span className="text-[11px] text-muted-foreground">
                            {CATEGORY_LABELS[result.detectedCategory] ??
                              result.detectedCategory}
                          </span>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(msg.id, result)}
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="mr-1 h-3.5 w-3.5 text-primary" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="mr-1 h-3.5 w-3.5" />
                            Salin
                          </>
                        )}
                      </Button>
                    </div>

                    {isInsufficient ? (
                      <Alert className="border-warning/70 bg-warning/15 text-foreground">
                        <AlertTriangle className="h-4 w-4 text-warning-foreground" />
                        <AlertTitle>Informasi Belum Tersedia</AlertTitle>
                        <AlertDescription className="leading-relaxed">
                          {renderFormattedInline(result.answer.directAnswer)}
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <p className="max-w-[68ch] font-display text-base font-medium leading-[1.45] text-foreground sm:text-lg">
                        {renderFormattedInline(result.answer.directAnswer)}
                      </p>
                    )}

                    {result.answer.explanation &&
                      renderFormattedBlocks(
                        result.answer.explanation,
                        "max-w-[68ch] text-foreground/90",
                      )}

                    {result.answer.steps.length > 0 && (
                      <div className="space-y-2.5 border-t border-border pt-3.5">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground flex items-center gap-1.5">
                          <ListChecks className="h-3.5 w-3.5 text-primary" />
                          {isInsufficient
                            ? "Langkah yang Disarankan"
                            : "Langkah-Langkah"}
                        </h2>
                        <ol className="list-decimal space-y-2 pl-5 max-w-[68ch] text-foreground/90 leading-relaxed marker:font-mono marker:text-xs marker:font-medium marker:text-primary">
                          {result.answer.steps.map((step, idx) => (
                            <li key={idx} className="pl-1">
                              {renderFormattedInline(stripLeadingMarker(step))}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {result.answer.checklist.length > 0 && (
                      <div className="space-y-2.5 rounded-xl border border-border bg-muted/40 p-4">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground flex items-center gap-1.5">
                          <CheckSquare className="h-3.5 w-3.5 text-primary" />
                          Daftar Periksa Persyaratan
                        </h2>
                        <div className="space-y-2.5 pt-0.5">
                          {result.answer.checklist.map((item, idx) => {
                            const key = `${msg.id}-chk-${idx}`;
                            return (
                              <label
                                key={key}
                                className="flex items-start gap-2.5 cursor-pointer text-sm leading-relaxed"
                              >
                                <Checkbox
                                  checked={Boolean(checkedItems[key])}
                                  onCheckedChange={(checked) =>
                                    setCheckedItems((prev) => ({
                                      ...prev,
                                      [key]: Boolean(checked),
                                    }))
                                  }
                                  className="mt-1"
                                />
                                <span
                                  className={cn(
                                    "min-w-0",
                                    checkedItems[key] &&
                                      "line-through text-muted-foreground",
                                  )}
                                >
                                  {renderFormattedInline(
                                    stripLeadingMarker(item),
                                  )}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {result.sources.length > 0 && (
                      <div className="space-y-2 border-t border-border pt-3">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                          Sumber Referensi ({result.sources.length})
                        </h2>
                        <div className="grid grid-cols-1 gap-2.5">
                          {result.sources.map((src: SourceCitation, idx) => (
                            <SourceCard
                              key={`${src.documentId}-${idx}`}
                              source={src}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {isInsufficient &&
                      result.suggestedDirectoryLinks.length > 0 && (
                        <div className="space-y-2 border-t border-border pt-3">
                          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                            Kanal Instansi Resmi Terkait
                          </h2>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {result.suggestedDirectoryLinks.map((inst, idx) => (
                              <a
                                key={idx}
                                href={inst.website ?? inst.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:border-primary/50"
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <Building2 className="h-4 w-4 shrink-0 text-primary" />
                                  <span className="truncate">{inst.name}</span>
                                </span>
                                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                              </a>
                            ))}
                          </div>
                          <Link
                            href="/direktori"
                            className="inline-block text-xs font-medium text-primary hover:underline"
                          >
                            Lihat seluruh direktori instansi
                          </Link>
                        </div>
                      )}

                    {result.answer.importantNotes.length > 0 && (
                      <div className="rounded-xl border border-border bg-muted/45 p-3.5 space-y-1.5">
                        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground flex items-center gap-1.5">
                          <ShieldAlert className="h-3.5 w-3.5 text-muted-foreground" />
                          Catatan Penting
                        </h2>
                        <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted-foreground">
                          {result.answer.importantNotes.map((note, idx) => (
                            <li key={idx}>
                              {renderFormattedInline(stripLeadingMarker(note))}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <FeedbackWidget
                      documentId={result.sources[0]?.documentId ?? null}
                    />
                  </div>
                </m.div>
              );
            })}
          </AnimatePresence>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-xs border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse [animation-delay:300ms]" />
              </span>
              <span>LAYANI sedang mengetik...</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Kendala Permintaan</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        )}

        <div ref={endRef} />
      </div>

      <div className="shrink-0 border-t border-border bg-card px-3 py-2.5 sm:px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuestion(input);
          }}
          className="flex items-end gap-2"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submitQuestion(input);
              }
            }}
            placeholder="Ketik pesan atau sapaan di sini..."
            rows={1}
            maxLength={1000}
            disabled={loading}
            aria-label="Kolom pesan untuk asisten LAYANI"
            className="min-h-[44px] max-h-32 flex-1 resize-none rounded-xl border-input bg-background px-4 py-2.5 text-base sm:text-sm"
          />
          {loading ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleStop}
              aria-label="Hentikan jawaban"
              className="h-11 w-11 shrink-0 rounded-full"
            >
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              disabled={input.trim().length < 1}
              aria-label="Kirim pesan"
              className="h-11 w-11 shrink-0 rounded-full"
            >
              <Send className="h-4 w-4" />
            </Button>
          )}
        </form>
      </div>
    </div>
  );
}
