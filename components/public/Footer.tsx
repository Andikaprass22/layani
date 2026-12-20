import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 md:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <span className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
              LAYANI
            </span>
            <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
              Semua Informasi Layanan Publik, Lebih Mudah Dipahami. Asisten
              informasi layanan publik independen untuk warga Kabupaten Lombok
              Timur.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Navigasi
            </h2>
            <ul className="space-y-2 text-sm text-foreground/85">
              <li>
                <Link
                  href="/layanan/administrasi"
                  className="hover:text-primary hover:underline"
                >
                  Administrasi Kependudukan
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan/kesehatan"
                  className="hover:text-primary hover:underline"
                >
                  Kesehatan
                </Link>
              </li>
              <li>
                <Link
                  href="/layanan/pendidikan"
                  className="hover:text-primary hover:underline"
                >
                  Pendidikan
                </Link>
              </li>
              <li>
                <Link
                  href="/direktori"
                  className="hover:text-primary hover:underline"
                >
                  Direktori Instansi
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang"
                  className="hover:text-primary hover:underline"
                >
                  Tentang & Privasi
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Privasi & Penafian
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Percakapan di LAYANI bersifat sementara selama sesi berlangsung dan
              tidak disimpan secara permanen. Jangan masukkan NIK, nomor KK,
              atau kata sandi layanan apa pun.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              LAYANI adalah asisten informasi publik independen dan bukan
              aplikasi atau kanal resmi pemerintah daerah.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
          <p>LAYANI — Kabupaten Lombok Timur, Nusa Tenggara Barat</p>
          <p>Setiap jawaban prosedural merujuk pada dokumen publik terverifikasi.</p>
        </div>
      </div>
    </footer>
  );
}
