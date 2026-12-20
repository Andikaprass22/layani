import Image from "next/image";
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
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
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
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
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
      <section className="relative flex min-h-[100dvh] items-center overflow-hidden border-b border-border bg-background pt-16 pb-6 lg:pb-0">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[46%] xl:w-[50%]"
        >
          <svg
            viewBox="0 0 800 800"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient
                id="layaniHeroSweep"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#2b6459" />
                <stop offset="55%" stopColor="#1e4a42" />
                <stop offset="100%" stopColor="#143530" />
              </linearGradient>
              <clipPath id="layaniHeroClipPath" clipPathUnits="objectBoundingBox">
                <path d="M 0.1375 0 C 0.0375 0.275, 0.0075 0.5875, 0.11 0.76875 C 0.18125 0.89375, 0.3625 0.9625, 0.575 1 L 1 1 L 1 0 Z" />
              </clipPath>
              <pattern
                id="layaniDotArc"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="3"
                  cy="3"
                  r="1.9"
                  fill="#5e9c8f"
                  fillOpacity="0.4"
                />
              </pattern>
            </defs>

            <path
              d="M 110 0 C 30 220, 6 470, 88 615 C 145 715, 290 770, 460 800 L 800 800 L 800 0 Z"
              fill="url(#layaniHeroSweep)"
            />

            <circle
              cx="118"
              cy="565"
              r="185"
              fill="none"
              stroke="url(#layaniDotArc)"
              strokeWidth="44"
              strokeDasharray="330 420"
              strokeDashoffset="-12"
            />

            <g
              fill="none"
              stroke="#2d6359"
              strokeOpacity="0.42"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M -20 412 Q -2 400, 16 412 T 52 412 T 88 412 T 124 412" />
              <path d="M -20 428 Q -2 416, 16 428 T 52 428 T 88 428 T 124 428" />
            </g>
          </svg>
        </div>

        <div className="relative z-20 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8 lg:static lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="relative z-20 lg:col-span-6 lg:pr-4 xl:pr-6 space-y-5 sm:space-y-6">
              <div className="space-y-4">
                <h1 className="font-display text-[clamp(2rem,3.9vw,3.45rem)] font-medium leading-[1.05] tracking-[-0.028em] text-foreground text-balance">
                  Urus Kebutuhan Layanan Publik Jadi{" "}
                  <span className="italic font-normal text-primary/80">
                    Lebih Mudah.
                  </span>
                </h1>

                <p className="max-w-[50ch] text-sm text-muted-foreground sm:text-base lg:text-[1.02rem] leading-relaxed">
                  Temukan informasi administrasi kependudukan, kesehatan, dan
                  pendidikan di Lombok Timur. Tanyakan langsung kepada LAYANI AI
                  dan dapatkan penjelasan beserta sumber informasinya.
                </p>
              </div>

              <div className="space-y-3">
                <HeroSearch />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/70">
                    Coba tanya:
                  </span>
                  {FALLBACK_POPULAR_QUESTIONS.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      href={`/assistant?category=${encodeURIComponent(item.categorySlug)}&q=${encodeURIComponent(item.question)}`}
                      className="underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                    >
                      {item.question.replace(/\?$/, "")}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 border-t border-border/80 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Button asChild size="lg" className="h-11 w-full rounded-lg px-6 sm:h-10 sm:w-auto">
                  <Link href="/assistant">
                    <MessageSquareText className="mr-2 h-4 w-4" />
                    Mulai Bertanya
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="h-11 w-full text-foreground hover:text-primary sm:h-10 sm:w-auto"
                >
                  <a href="#kategori-layanan">
                    Jelajahi Layanan
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </a>
                </Button>
              </div>

              <p className="text-[11px] text-muted-foreground">
                Kabupaten Lombok Timur, NTB · Asisten informasi publik independen
                berbasis sumber resmi.
              </p>
            </div>

            <div className="lg:col-span-6 lg:static">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#2b6459,#143530)] sm:aspect-[16/9] sm:rounded-3xl md:aspect-auto md:h-[380px] lg:absolute lg:inset-y-0 lg:right-0 lg:z-10 lg:h-full lg:w-[46%] xl:w-[50%] lg:rounded-none lg:bg-none lg:[clip-path:url(#layaniHeroClipPath)]">
                <Image
                  src="/images/hero-kantor-bupati-lotim.jpg"
                  alt="Gedung Kantor Bupati Lombok Timur di Selong"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 46vw, 50vw"
                  className="object-cover object-[50%_28%]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#1e4a42]/14 mix-blend-multiply"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#143530]/40 via-transparent to-[#2b6459]/12"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden lg:block absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#143530]/28 to-transparent"
                />
                <Link
                  href="/tentang"
                  className="lg:hidden absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-card/95 px-3 py-1.5 text-[11px] font-medium text-primary shadow-sm"
                >
                  Gratis · Tanpa Akun
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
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
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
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
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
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
