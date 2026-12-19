import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Tentang LAYANI — Asisten Informasi Layanan Publik",
  description:
    "Mengenal tujuan, cakupan layanan, cara kerja AI berbasis sumber, kebijakan privasi, dan keterbatasan LAYANI untuk warga Kabupaten Lombok Timur.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3 border-b border-border pb-8">
        <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl">
          Tentang LAYANI
        </h1>
        <p className="max-w-[65ch] text-base text-muted-foreground leading-relaxed">
          Semua Informasi Layanan Publik, Lebih Mudah Dipahami. LAYANI adalah
          asisten informasi layanan publik berbasis kecerdasan buatan untuk
          membantu warga Kabupaten Lombok Timur, Nusa Tenggara Barat memahami
          prosedur, persyaratan, dan kanal resmi layanan masyarakat.
        </p>
      </div>

      <Alert className="border-warning/70 bg-warning/15 text-foreground">
        <ShieldAlert className="h-4 w-4 text-warning-foreground" />
        <AlertTitle>Penafian Non-Pemerintah</AlertTitle>
        <AlertDescription>
          LAYANI adalah asisten informasi publik independen dan{" "}
          <strong>bukan aplikasi resmi pemerintah</strong>. LAYANI tidak
          mewakili instansi pemerintah mana pun dan tidak menggantikan kanal
          layanan resmi pemerintah daerah.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 border-t border-border md:grid-cols-2 md:gap-x-12">
        <section className="border-b border-border py-7 space-y-2.5">
          <h2 className="font-display text-xl font-medium text-foreground">
            Cara Kerja AI Berbasis Sumber
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            LAYANI tidak menjawab pertanyaan prosedural hanya dari ingatan model
            AI. Setiap pertanyaan ditelusuri terlebih dahulu ke potongan dokumen
            publik yang telah ditinjau dan berstatus aktif.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Jika dokumen pendukung tidak mencukupi, LAYANI menyatakan secara
            jujur bahwa informasi belum tersedia dan mengarahkan Anda ke
            direktori instansi resmi.
          </p>
        </section>

        <section className="border-b border-border py-7 space-y-2.5">
          <h2 className="font-display text-xl font-medium text-foreground">
            Seleksi Sumber & Kategori Awal
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Dokumen dikumpulkan secara hibrida (dokumen PDF/teks dan URL resmi
            yang ditinjau manual oleh pengelola sebelum diaktifkan).
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Fokus awal layanan mencakup tiga kategori utama:{" "}
            <strong className="text-foreground font-medium">
              Administrasi Kependudukan
            </strong>
            ,{" "}
            <strong className="text-foreground font-medium">Kesehatan</strong>,
            dan{" "}
            <strong className="text-foreground font-medium">Pendidikan</strong>.
          </p>
        </section>

        <section className="border-b border-border py-7 space-y-2.5">
          <h2 className="font-display text-xl font-medium text-foreground">
            Kebijakan Privasi Warga
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Warga dapat mengakses seluruh fitur publik tanpa pendaftaran dan
            tanpa login.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Percakapan disimpan sementara hanya di memori sesi aktif dan hilang
            saat halaman dimuat ulang. Jangan masukkan NIK, nomor KK, atau
            kredensial BPJS pribadi.
          </p>
        </section>

        <section className="border-b border-border py-7 space-y-2.5">
          <h2 className="font-display text-xl font-medium text-foreground">
            Keterbatasan Informasi
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Aturan daerah, jadwal, dan persyaratan dapat berubah sewaktu-waktu.
            Setiap kartu sumber menampilkan tanggal pengecekan terakhir untuk
            membantu Anda menilai keaktualan dokumen.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Untuk topik kesehatan, LAYANI hanya memberi informasi navigasi
            layanan publik, bukan diagnosis atau saran pengobatan medis.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button asChild size="lg">
          <Link href="/assistant">Tanya LAYANI Sekarang</Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="bg-card">
          <Link href="/direktori">Lihat Direktori Instansi</Link>
        </Button>
      </div>
    </div>
  );
}
