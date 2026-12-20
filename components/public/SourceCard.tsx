import { ExternalLink, FileText, Building2, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type SourceCitation = {
  documentId: string;
  title: string;
  institutionName: string | null;
  publicationDate: string | null;
  checkedAt: string;
  pageNumber: number | null;
  verificationStatus: string;
  sourceUrl: string | null;
  excerpt: string;
};

function formatDateId(value: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function SourceCard({ source }: { source: SourceCitation }) {
  const checkedLabel = formatDateId(source.checkedAt);
  const pubLabel = formatDateId(source.publicationDate);
  const hasValidLink =
    typeof source.sourceUrl === "string" &&
    (source.sourceUrl.startsWith("https://") ||
      source.sourceUrl.startsWith("http://"));

  return (
    <div className="min-w-0 rounded-xl border border-border bg-background/70 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 text-sm font-semibold leading-snug text-foreground flex items-start gap-2 break-words">
          <FileText className="h-4 w-4 shrink-0 text-primary mt-0.5" />
          <span>{source.title}</span>
        </h3>
        <Badge variant="secondary" className="text-[11px] font-normal shrink-0">
          {source.verificationStatus === "ACTIVE"
            ? "Terverifikasi Aktif"
            : source.verificationStatus}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {source.institutionName && (
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" />
            {source.institutionName}
          </span>
        )}
        {pubLabel && (
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px]">
            <Calendar className="h-3 w-3" />
            Terbit: {pubLabel}
          </span>
        )}
        {checkedLabel && (
          <span className="font-mono tabular-nums text-[11px]">
            Diperiksa: {checkedLabel}
          </span>
        )}
        {source.pageNumber !== null && (
          <span className="font-mono tabular-nums text-[11px]">
            Halaman {source.pageNumber}
          </span>
        )}
      </div>

      <p className="border-l border-border pl-3 text-xs text-foreground/85 leading-relaxed whitespace-normal break-words line-clamp-3">
        {source.excerpt.replace(/\s+/g, " ").trim()}
      </p>

      <div>
        {hasValidLink ? (
          <a
            href={source.sourceUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Buka sumber dokumen
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">
            Tautan eksternal sumber belum tersedia
          </span>
        )}
      </div>
    </div>
  );
}
