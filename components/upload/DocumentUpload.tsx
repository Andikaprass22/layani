"use client";

import { useState, useRef } from "react";
import { useUploadThing } from "@/lib/uploadthing-client";
import { FileUp, Loader2, X, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export type UploadedDocumentPayload = {
  fileKey: string;
  fileUrl: string;
  fileName: string;
  mimeType:
    | "application/pdf"
    | "text/plain"
    | "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
};

const ALLOWED_MIME_TYPES = new Set<string>([
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function inferMimeType(file: File): UploadedDocumentPayload["mimeType"] | null {
  if (ALLOWED_MIME_TYPES.has(file.type)) {
    return file.type as UploadedDocumentPayload["mimeType"];
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".txt")) return "text/plain";
  if (lower.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  return null;
}

export function DocumentUpload({
  onUploaded,
  onCleared,
}: {
  onUploaded?: (payload: UploadedDocumentPayload) => void;
  onCleared?: () => void;
}) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("documentUploader", {
    onClientUploadComplete: (res) => {
      const uploaded = res?.[0];
      if (uploaded) {
        const mimeType =
          (uploaded.serverData?.mimeType as UploadedDocumentPayload["mimeType"] | undefined) ??
          "application/pdf";
        setFileUrl(uploaded.ufsUrl);
        setFileName(uploaded.name);
        onUploaded?.({
          fileKey: uploaded.key,
          fileUrl: uploaded.ufsUrl,
          fileName: uploaded.name,
          mimeType,
        });
      }
      setUploading(false);
    },
    onUploadError: (err) => {
      setError(err.message);
      setUploading(false);
    },
  });

  function handleSelect() {
    inputRef.current?.click();
  }

  async function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    const detectedMime = inferMimeType(file);
    if (!detectedMime) {
      setError("Format berkas harus PDF, DOCX, atau TXT.");
      return;
    }

    setError(null);
    setUploading(true);
    await startUpload([file]);
  }

  return (
    <div className="w-full h-full flex flex-col">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {fileUrl && fileName ? (
        <div className="relative group flex flex-col items-center justify-center w-full flex-1 min-h-[220px] rounded-xl border border-border bg-muted/20 transition-colors hover:bg-muted/30">
          <div className="flex flex-col items-center space-y-3 text-center p-6">
            <div className="p-3.5 rounded-full bg-primary/10 text-primary">
              <FileText className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-[260px]">
              <p className="text-sm font-medium text-foreground truncate" title={fileName}>
                {fileName}
              </p>
              <p className="text-xs text-muted-foreground truncate" title={fileUrl}>
                Siap disimpan sebagai draf dokumen
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFileUrl(null);
              setFileName(null);
              onCleared?.();
            }}
            className="absolute top-3 right-3 p-2 bg-muted hover:bg-destructive hover:text-white text-muted-foreground rounded-full transition-colors"
            title="Hapus berkas"
            aria-label="Hapus berkas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={handleSelect}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleSelect();
            }
          }}
          className={cn(
            "relative flex flex-col items-center justify-center w-full flex-1 min-h-[220px] py-8 px-4 rounded-xl border-2 border-dashed cursor-pointer transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/30",
          )}
        >
          <div className="relative z-10 flex flex-col items-center justify-center space-y-3">
            <div className="p-3 rounded-full bg-primary/5 text-primary">
              {uploading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <FileUp className="w-6 h-6" />
              )}
            </div>

            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-foreground">
                {uploading
                  ? "Mengunggah dokumen..."
                  : "Klik atau seret dokumen ke sini"}
              </p>
              {!uploading && (
                <p className="text-xs text-muted-foreground">
                  Mendukung PDF, DOCX, atau TXT (maks. 16MB)
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-center gap-2">
          <X className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}
