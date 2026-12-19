# Product Requirements: LAYANI MVP

## Ringkasan Produk

**LAYANI** (*"Semua Informasi Layanan Publik, Lebih Mudah Dipahami."*) adalah asisten informasi layanan publik berbasis AI untuk warga Kabupaten Lombok Timur, Nusa Tenggara Barat. LAYANI bersifat independen dan bukan aplikasi resmi pemerintah daerah.

## Pengguna & Akses

- **Warga Kabupaten Lombok Timur (Publik)**: Mengakses seluruh rute publik (`/`, `/assistant`, `/layanan/[slug]`, `/direktori`, `/tentang`) tanpa akun, tanpa pendaftaran, dan tanpa login.
- **Administrator**: Mengelola basis pengetahuan dokumen, kategori, topik layanan, pertanyaan populer, direktori instansi, serta umpan balik anonim melalui `/admin/*` setelah autentikasi di `/admin/login`.

## Kategori Layanan Awal

1. **Administrasi Kependudukan** (`/layanan/administrasi`): KTP-el, Kartu Keluarga, Akta Kelahiran, Akta Kematian, KIA, Identitas Kependudukan Digital (IKD).
2. **Kesehatan** (`/layanan/kesehatan`): BPJS Kesehatan / JKN, UHC Lombok Timur, Puskesmas, RSUD Dr. R. Soedjono Selong, Pemeriksaan Kesehatan Gratis (PKG).
3. **Pendidikan** (`/layanan/pendidikan`): SPMB / penerimaan murid baru, jalur pendaftaran, Program Indonesia Pintar (PIP), informasi pendidikan daerah.

## Prinsip Inti & Kebutuhan Fungsional

1. **Tanpa Persistensi Percakapan**: Obrolan di `/assistant` hanya berada di memori sesi peramban. Tidak ada tabel percakapan di basis data, tidak disimpan di `localStorage`/`IndexedDB`, dan tidak dicatat dalam log server.
2. **Jawaban Berbasis Sumber Nyata**: Klaim prosedural wajib merujuk pada dokumen berstatus `ACTIVE` di `pgvector`. Jika bukti tidak mencukupi, sistem mengembalikan status jujur tanpa mengarang persyaratan, biaya, jadwal, atau alamat.
3. **Seluruh Data Dinamis Berbasis CRUD**: `Category`, `ServiceTopic`, `Institution`, `Document` (+ `DocumentChunk`), dan `SuggestedQuestion` mendukung operasi Create, Read, Update, Delete oleh admin; `Feedback` mendukung Create anonim oleh publik serta Read dan Delete oleh admin.
4. **Unggah Berkas Terbatas untuk Admin**: Hanya administrator yang mengunggah dokumen sumber (`PDF`, `DOCX`, `TXT`) via UploadThing v7 (`UPLOADTHING_TOKEN`) atau menambahkan URL sumber resmi; warga publik tidak mengunggah berkas atau gambar.
5. **Privasi & Keamanan**: Sistem tidak meminta NIK, nomor KK, kata sandi BPJS, atau identitas pelapor umpan balik.
