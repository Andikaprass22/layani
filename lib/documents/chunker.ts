import type { ExtractedPage } from "./extract";

export type TextChunk = {
  chunkIndex: number;
  content: string;
  pageNumber: number | null;
};

const TARGET_CHUNK_CHARS = 900;
const CHUNK_OVERLAP_CHARS = 150;

function splitParagraphIntoChunks(text: string): string[] {
  const normalized = text.trim();
  if (!normalized) return [];
  if (normalized.length <= TARGET_CHUNK_CHARS) {
    return [normalized];
  }

  const paragraphs = normalized.split(/\n\n+/);
  const chunks: string[] = [];
  let buffer = "";

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (buffer.length > 0 && buffer.length + trimmed.length + 2 > TARGET_CHUNK_CHARS) {
      chunks.push(buffer.trim());
      const overlap = buffer.slice(Math.max(0, buffer.length - CHUNK_OVERLAP_CHARS)).trim();
      buffer = overlap ? `${overlap}\n\n${trimmed}` : trimmed;
    } else {
      buffer = buffer ? `${buffer}\n\n${trimmed}` : trimmed;
    }

    while (buffer.length > TARGET_CHUNK_CHARS + 250) {
      const slicePoint = buffer.lastIndexOf(". ", TARGET_CHUNK_CHARS);
      const cutAt = slicePoint > 300 ? slicePoint + 1 : TARGET_CHUNK_CHARS;
      chunks.push(buffer.slice(0, cutAt).trim());
      const tail = buffer.slice(Math.max(0, cutAt - CHUNK_OVERLAP_CHARS)).trim();
      buffer = tail;
    }
  }

  if (buffer.trim().length > 0) {
    chunks.push(buffer.trim());
  }

  return chunks;
}

export function chunkExtractedPages(pages: ExtractedPage[]): TextChunk[] {
  const allChunks: TextChunk[] = [];
  let nextIndex = 0;

  for (const page of pages) {
    const pageChunks = splitParagraphIntoChunks(page.text);
    for (const content of pageChunks) {
      allChunks.push({
        chunkIndex: nextIndex,
        content,
        pageNumber: page.pageNumber,
      });
      nextIndex += 1;
    }
  }

  return allChunks;
}
