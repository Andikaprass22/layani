"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Send,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FeedbackTypeValue = "HELPFUL" | "NOT_HELPFUL" | "INACCURATE" | "OUTDATED";

const FEEDBACK_OPTIONS: Array<{
  value: FeedbackTypeValue;
  label: string;
  icon: typeof ThumbsUp;
}> = [
  { value: "HELPFUL", label: "Membantu", icon: ThumbsUp },
  { value: "NOT_HELPFUL", label: "Kurang Jelas", icon: ThumbsDown },
  { value: "INACCURATE", label: "Kurang Akurat", icon: AlertCircle },
  { value: "OUTDATED", label: "Perlu Diperbarui", icon: Clock },
];

export function FeedbackWidget({
  documentId,
}: {
  documentId?: string | null;
}) {
  const [selectedType, setSelectedType] =
    useState<FeedbackTypeValue | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedType || submitting) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedbackType: selectedType,
          documentId: documentId || null,
          message: message.trim() || null,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        toast.error(payload.error ?? "Gagal mengirim umpan balik.");
        return;
      }

      setSubmitted(true);
      setMessage("");
      toast.success("Terima kasih! Umpan balik anonim Anda telah dicatat.");
    } catch {
      toast.error("Tidak dapat mengirim umpan balik saat ini.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex items-center gap-2 border-t border-border/50 pt-3 text-xs text-muted-foreground">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Terima kasih atas umpan balik anonim Anda untuk meningkatkan kualitas
          informasi.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 border-t border-border/50 pt-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground mr-1">
          Apakah jawaban ini membantu?
        </span>
        {FEEDBACK_OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = selectedType === option.value;
          return (
            <Button
              key={option.value}
              type="button"
              variant={active ? "secondary" : "ghost"}
              size="sm"
              onClick={() =>
                setSelectedType(active ? null : option.value)
              }
              className={cn(
                "h-7 px-2 text-xs gap-1",
                active && "border border-primary/40 text-primary font-medium",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {option.label}
            </Button>
          );
        })}
      </div>

      {selectedType && (
        <form
          onSubmit={handleSubmit}
          className="space-y-2 rounded-xl border border-border/70 bg-muted/30 p-3"
        >
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Catatan singkat opsional (maks. 500 karakter; jangan cantumkan NIK atau data pribadi)..."
            aria-label="Catatan umpan balik opsional"
            className="min-h-[60px] bg-card text-xs"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">
              Anonim · {message.length}/500
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => {
                  setSelectedType(null);
                  setMessage("");
                }}
                disabled={submitting}
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-7 gap-1 text-xs"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Kirim Masukan
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
