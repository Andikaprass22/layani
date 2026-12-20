"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { m } from "motion/react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message ?? "Email atau kata sandi salah.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat memproses login administrator.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2 bg-background">
      <div className="relative flex flex-col gap-4 overflow-hidden p-6 md:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden [mask-image:radial-gradient(ellipse_72%_62%_at_50%_50%,rgba(0,0,0,0.38)_0%,black_100%)]"
        >
          <m.div
            className="absolute -inset-16"
            animate={{ x: [0, 64], y: [0, 64] }}
            transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
          >
            <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="layaniBatikEmbossed"
                  width="64"
                  height="64"
                  patternUnits="userSpaceOnUse"
                >
                  <g
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.65"
                    strokeWidth="1"
                    transform="translate(0.8 0.8)"
                  >
                    <path d="M32 4C40 16 40 24 32 32C24 24 24 16 32 4Z" />
                    <path d="M32 60C40 48 40 40 32 32C24 40 24 48 32 60Z" />
                    <path d="M4 32C16 24 24 24 32 32C24 40 16 40 4 32Z" />
                    <path d="M60 32C48 24 40 24 32 32C40 40 48 40 60 32Z" />
                    <circle cx="32" cy="32" r="3" />
                    <circle cx="0" cy="0" r="10" />
                    <circle cx="64" cy="0" r="10" />
                    <circle cx="0" cy="64" r="10" />
                    <circle cx="64" cy="64" r="10" />
                    <path d="M0 32L32 0L64 32L32 64Z" strokeOpacity="0.35" />
                  </g>
                  <g
                    fill="none"
                    stroke="#1e4a42"
                    strokeOpacity="0.068"
                    strokeWidth="1"
                  >
                    <path d="M32 4C40 16 40 24 32 32C24 24 24 16 32 4Z" />
                    <path d="M32 60C40 48 40 40 32 32C24 40 24 48 32 60Z" />
                    <path d="M4 32C16 24 24 24 32 32C24 40 16 40 4 32Z" />
                    <path d="M60 32C48 24 40 24 32 32C40 40 48 40 60 32Z" />
                    <circle cx="32" cy="32" r="3" />
                    <circle cx="0" cy="0" r="10" />
                    <circle cx="64" cy="0" r="10" />
                    <circle cx="0" cy="64" r="10" />
                    <circle cx="64" cy="64" r="10" />
                    <path d="M0 32L32 0L64 32L32 64Z" strokeOpacity="0.04" />
                  </g>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#layaniBatikEmbossed)" />
            </svg>
          </m.div>
        </div>

        <m.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex justify-start items-center"
        >
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-muted-foreground hover:text-foreground rounded-full -ml-3"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali ke Beranda
            </Link>
          </Button>
        </m.div>

        <div className="relative z-10 flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
              <FieldGroup>
                <m.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <span className="font-display text-lg font-semibold tracking-[-0.02em] text-primary">
                    LAYANI
                  </span>
                  <h1 className="sr-only">Masuk Panel Admin</h1>
                </m.div>

                {error && (
                  <m.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
                  >
                    {error}
                  </m.div>
                )}

                <m.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Field>
                    <FieldLabel htmlFor="email">Email Administrator</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@layani.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className={cn(
                        "bg-card transition-colors",
                        error && "border-destructive/60",
                      )}
                      required
                    />
                  </Field>
                </m.div>

                <m.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.2,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Field>
                    <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError("");
                        }}
                        className={cn(
                          "bg-card pr-10 transition-colors",
                          error && "border-destructive/60",
                        )}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? "Sembunyikan kata sandi"
                            : "Lihat kata sandi"
                        }
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </Field>
                </m.div>

                <m.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.26,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Field>
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? "Memverifikasi..." : "Masuk ke Dasbor"}
                    </Button>
                  </Field>
                </m.div>
              </FieldGroup>
            </form>
          </div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden border-l border-border bg-[#12322c] lg:flex lg:flex-col lg:justify-between p-12">
        <m.div
          className="absolute inset-0"
          animate={{ scale: [1.02, 1.07, 1.02] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/images/hero-kantor-bupati-lotim.jpg"
            alt="Gedung Kantor Bupati Lombok Timur di Selong"
            fill
            priority
            sizes="50vw"
            className="object-cover object-[50%_28%]"
          />
        </m.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0c2621]/78 via-[#0c2621]/28 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#091f1b]/95 via-[#0c2822]/82 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#143a33]/16 mix-blend-multiply"
        />

        <m.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex items-baseline gap-2.5"
        >
          <span className="font-display text-xl font-semibold tracking-[-0.02em] text-white drop-shadow-sm">
            LAYANI
          </span>
          <span className="text-xs font-medium tracking-wide text-white/80">
            Administrator
          </span>
        </m.div>

        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-lg space-y-5"
        >
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-white leading-tight drop-shadow-sm">
              Semua Informasi Layanan Publik, Lebih Mudah Dipahami.
            </h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Kelola dokumen sumber pengetahuan resmi, tinjau teks hasil
              ekstraksi sebelum diaktifkan, perbarui direktori instansi
              Kabupaten Lombok Timur, dan pantau umpan balik warga secara aman.
            </p>
          </div>
          <p className="border-t border-white/20 pt-4 text-xs text-white/70">
            Akses terbatas hanya untuk akun administrator yang telah terdaftar.
          </p>
        </m.div>
      </div>
    </div>
  );
}
