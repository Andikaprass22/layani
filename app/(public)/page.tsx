import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  MessageSquareText,
} from "lucide-react";
import { HeroSearch } from "@/components/public/HeroSearch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveCategories } from "@/lib/dal/categories";
import { getActiveSuggestedQuestions } from "@/lib/dal/questions";

const FALLBACK_POPULAR_QUESTIONS = [
  {
    id: "sample-1",
    question: "Bagaimana cara mengurus KTP-el?",
    categorySlug: "administrasi",
  },
  {
    id: "sample-2",
    question: "Apa saja persyaratan membuat Kartu Keluarga?",
    categorySlug: "administrasi",
  },
  {
    id: "sample-3",
    question: "Bagaimana cara mengecek status BPJS?",
    categorySlug: "kesehatan",
  },
  {
    id: "sample-4",
    question: "Apa saja jalur pendaftaran sekolah?",
    categorySlug: "pendidikan",
  },
];

function CategoriesAndQuestionsFallback() {
  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-44 w-full rounded-lg" />
        <Skeleton className="h-44 w-full rounded-lg" />
        <Skeleton className="h-44 w-full rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
      </div>
    </div>
  );
}

async function DynamicCategoriesSection() {
  const categories = await getActiveCategories();

  return (
    <section
      id="kategori-layanan"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
            Kategori Layanan Utama
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            Telusuri topik dan dokumen resmi yang sudah diverifikasi pada
            masing-masing bidang layanan.
          </p>
        </div>
        <Link
          href="/direktori"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Direktori Instansi
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="border-y border-border py-8 text-sm text-muted-foreground">
          Belum ada kategori layanan aktif yang dikonfigurasi.
        </div>
      ) : (
        <div className="grid grid-cols-1 border-y border-border divide-y divide-border md:grid-cols-3 md:divide-y-0 md:divide-x">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/layanan/${cat.slug}`}
              className="group flex flex-col justify-between py-7 md:px-7 first:md:pl-0 last:md:pr-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="space-y-3">
                <h3 className="font-display text-xl font-medium tracking-[-0.015em] text-foreground group-hover:text-primary transition-colors">
                  {cat.name}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {cat.description}
                </p>

                {cat.serviceTopics.length > 0 ? (
                  <p className="pt-1 text-xs text-foreground/75 leading-relaxed">
                    {cat.serviceTopics
                      .slice(0, 6)
                      .map((topic) => topic.name)
                      .join(" · ")}
                  </p>
                ) : (
                  <p className="pt-1 text-xs text-muted-foreground">
                    Belum ada topik layanan terverifikasi di kategori ini.
                  </p>
                )}
              </div>

              <span className="mt-6 inline-flex items-center text-xs font-medium text-primary">
                Telusuri kategori
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

async function DynamicPopularQuestionsSection() {
  const dbQuestions = await getActiveSuggestedQuestions();
  const isFromDatabase = dbQuestions.length > 0;
  const items = isFromDatabase
    ? dbQuestions.map((q) => ({
        id: q.id,
        question: q.question,
        categorySlug: q.category?.slug ?? null,
      }))
    : FALLBACK_POPULAR_QUESTIONS;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
            Pertanyaan Populer
          </h2>
          <p className="text-sm text-muted-foreground">
            {isFromDatabase
              ? "Pilih salah satu pertanyaan untuk membuka jawaban bersumber di asisten."
              : "Contoh pertanyaan awal untuk memulai penelusuran informasi layanan."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 border-t border-border md:grid-cols-2 md:gap-x-10">
        {items.map((item) => {
          const href = item.categorySlug
            ? `/assistant?category=${encodeURIComponent(item.categorySlug)}&q=${encodeURIComponent(item.question)}`
            : `/assistant?q=${encodeURIComponent(item.question)}`;

          return (
            <Link
              key={item.id}
              href={href}
              className="group flex items-center justify-between gap-4 border-b border-border py-4 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              <span className="leading-snug">{item.question}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="w-full">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8 space-y-6">
              <h1 className="font-display text-4xl font-medium tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06] text-balance">
                Urus Kebutuhan Layanan Publik Jadi Lebih Mudah.
              </h1>

              <p className="max-w-[58ch] text-base text-muted-foreground sm:text-lg leading-relaxed">
                Temukan informasi administrasi kependudukan, kesehatan, dan
                pendidikan di Lombok Timur. Tanyakan langsung kepada LAYANI AI
                dan dapatkan penjelasan beserta sumber informasinya.
              </p>

              <HeroSearch />

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Button asChild size="lg" className="rounded-lg px-6">
                  <Link href="/assistant">
                    <MessageSquareText className="mr-2 h-4 w-4" />
                    Mulai Bertanya
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="text-foreground hover:text-primary"
                >
                  <a href="#kategori-layanan">
                    Jelajahi Layanan
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4 border-t border-border pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 space-y-4 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">
                Kabupaten Lombok Timur, NTB
              </p>
              <p className="leading-relaxed">
                Asisten informasi publik independen tanpa akun. Jawaban
                prosedural selalu merujuk pada dokumen resmi yang telah ditinjau
                atau mengarahkan ke direktori instansi terkait.
              </p>
              <Link
                href="/tentang"
                className="inline-flex items-center font-medium text-primary hover:underline"
              >
                Tentang metode verifikasi
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <CategoriesAndQuestionsFallback />
          </div>
        }
      >
        <DynamicCategoriesSection />
      </Suspense>

      <section className="border-y border-border bg-muted/45">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">
                Cara Kerja LAYANI
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Tiga tahap sederhana dari pertanyaan Anda hingga rujukan sumber
                yang dapat diperiksa ulang.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-border border-y border-border">
              <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-xs text-primary sm:col-span-2 pt-1 tabular-nums">
                  01
                </span>
                <div className="sm:col-span-10 space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    Pilih layanan atau ajukan pertanyaan
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Ketik kebutuhan layanan Anda secara langsung tanpa harus
                    mendaftar atau membuat akun.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-xs text-primary sm:col-span-2 pt-1 tabular-nums">
                  02
                </span>
                <div className="sm:col-span-10 space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    LAYANI mencari dari sumber tersedia
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sistem menelusuri potongan dokumen publik yang telah
                    ditinjau dan berstatus aktif.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
                <span className="font-mono text-xs text-primary sm:col-span-2 pt-1 tabular-nums">
                  03
                </span>
                <div className="sm:col-span-10 space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    Dapatkan penjelasan dan referensi
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Jawaban disusun dalam bahasa sederhana beserta daftar
                    rujukan sumber yang dapat diperiksa ulang.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
        }
      >
        <DynamicPopularQuestionsSection />
      </Suspense>

      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5 space-y-3">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
                Informasi Terbuka, Jujur, dan Independen
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Komitmen transparansi sumber dan privasi warga pada setiap
                jawaban.
              </p>
              <div className="pt-2">
                <Button asChild variant="outline" className="bg-card">
                  <Link href="/tentang">Pelajari Cara Kerja</Link>
                </Button>
              </div>
            </div>

            <ul className="md:col-span-7 divide-y divide-border border-y border-border text-sm text-foreground/85">
              <li className="py-3.5">
                LAYANI menggunakan informasi publik yang tersedia dan telah
                ditinjau pengelola.
              </li>
              <li className="py-3.5">
                Jawaban prosedural menyertakan referensi sumber setiap kali
                dokumen pendukung tersedia.
              </li>
              <li className="py-3.5">
                Informasi dapat belum lengkap atau mengalami perubahan aturan
                dari waktu ke waktu.
              </li>
              <li className="py-3.5">
                LAYANI adalah asisten independen dan bukan saluran layanan resmi
                pemerintah daerah.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
