"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/assistant");
      return;
    }
    router.push(`/assistant?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-2xl rounded-xl border border-input bg-card p-1.5 transition-colors focus-within:border-primary"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Contoh: Bagaimana cara mengurus Kartu Keluarga?"
            aria-label="Ajukan pertanyaan layanan publik"
            className="h-11 border-0 bg-transparent pl-10 text-base sm:text-sm shadow-none focus-visible:ring-0"
          />
        </div>
        <Button
          type="submit"
          size="lg"
          className="h-11 w-full shrink-0 rounded-lg px-5 text-sm font-medium sm:h-10 sm:w-auto"
        >
          Tanyakan
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
