"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      <div className="flex flex-col gap-4 p-6 md:p-10 relative">
        <div className="flex justify-start items-center">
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
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
              <FieldGroup>
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="font-display text-lg font-semibold tracking-[-0.02em] text-primary">
                    LAYANI
                  </span>
                  <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
                    Masuk Panel Admin
                  </h1>
                  <p className="text-sm text-balance text-muted-foreground">
                    Khusus administrator resmi pengelola basis pengetahuan dan
                    direktori layanan.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
                  >
                    {error}
                  </div>
                )}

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

                <Field>
                  <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    className={cn(
                      "bg-card transition-colors",
                      error && "border-destructive/60",
                    )}
                    required
                  />
                </Field>

                <Field>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Memverifikasi..." : "Masuk ke Dasbor"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex flex-col justify-between border-l border-border bg-secondary/40 p-12">
        <div className="flex items-baseline gap-2.5">
          <span className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
            LAYANI
          </span>
          <span className="text-xs text-muted-foreground">
            Administrator
          </span>
        </div>

        <div className="max-w-md space-y-4">
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-foreground leading-tight">
            Semua Informasi Layanan Publik, Lebih Mudah Dipahami.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Kelola dokumen sumber pengetahuan resmi, tinjau teks hasil
            ekstraksi sebelum diaktifkan, perbarui direktori instansi Kabupaten
            Lombok Timur, dan pantau umpan balik warga secara aman.
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          Akses terbatas hanya untuk akun administrator yang telah terdaftar.
        </p>
      </div>
    </div>
  );
}
