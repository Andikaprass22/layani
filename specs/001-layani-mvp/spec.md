# Feature Specification: LAYANI — Asisten Informasi Layanan Publik Kabupaten Lombok Timur

**Feature Branch**: `001-layani-mvp`  
**Created**: 2026-12-19  
**Status**: Validated  
**Input**: Audit seluruh proyek dan spesifikasi produk LAYANI (AI-Powered Public Service Information Assistant untuk Kabupaten Lombok Timur) dengan seluruh data statis menjadi dinamis berbasis basis data dan operasi CRUD penuh.

## Audit Proyek & Pemetaan Data Statis

### Hasil Audit Struktur Repositori Saat Ini

Berdasarkan inspeksi langsung terhadap seluruh repositori `c:\CODE\layani`, proyek saat ini masih berupa templat awal (`codenight-starter`) dan **belum memiliki berkas `lib/data.ts` maupun halaman domain LAYANI**. Struktur aktif saat ini meliputi:

- **Halaman Publik (`app/(public)/`)**:
  - `app/(public)/layout.tsx`: Pembungkus halaman publik terpusat.
  - `app/(public)/page.tsx`: Halaman beranda templat (`CodeNight Starter`) berisi pengumuman statis, judul/deskripsi starter, tombol login, badge kredit, dan daftar `Quick Start Guide`.
  - `app/(public)/login/page.tsx`: Halaman login email & kata sandi dengan gambar statis `/image.png`.
- **Halaman & Komponen Dashboard Terproteksi (`app/(dashboard)/`)**:
  - `app/(dashboard)/layout.tsx`: Shell dashboard dengan pengecekan sesi server, sidebar desktop (`CodeNight`), email pengguna, dan tombol keluar.
  - `app/(dashboard)/nav-links.tsx`: Daftar tautan navigasi sidebar statis (`Dashboard`, `Upload`).
  - `app/(dashboard)/mobile-sidebar.tsx`: Drawer navigasi mobile.
  - `app/(dashboard)/logout-button.tsx`: Tombol keluar sesi.
  - `app/(dashboard)/loading-skeleton.tsx`: Kerangka pemuatan dashboard.
  - `app/(dashboard)/dashboard/page.tsx`: Halaman sambutan statis (`Thank you for using CodeNight Starter`).
  - `app/(dashboard)/upload/page.tsx`: Halaman unggah dua panel (`Media Assets` dan `Documents`).
- **Komponen UI & Unggah (`components/`)**:
  - `components/ui/`: 14 primitif antarmuka standar (`alert-dialog`, `badge`, `button`, `card`, `combobox`, `dropdown-menu`, `field`, `input-group`, `input`, `label`, `select`, `separator`, `skeleton`, `textarea`).
  - `components/upload/ImageUpload.tsx` dan `components/upload/FileUpload.tsx`: Komponen unggah gambar dan berkas terautentikasi.
- **Lapisan Utilitas & Skema (`lib/`, `prisma/`)**:
  - `lib/auth.ts`, `lib/auth-client.ts`: Konfigurasi autentikasi sesi email/kata sandi.
  - `lib/prisma.ts`, `prisma/schema.prisma`, `prisma/seed.ts`: Baru memuat model identitas autentikasi (`user`, `session`, `account`, `verification`, `deviceSession`) dan seed satu akun admin awal; belum ada tabel domain LAYANI.
  - `lib/uploadthing.ts`, `lib/uploadthing-client.ts`, `app/api/uploadthing/route.ts`: Konfigurasi layanan unggah berkas dan gambar.
  - `lib/env.ts`, `lib/utils.ts`, `proxy.ts`: Validasi variabel lingkungan, utilitas kelas tampilan, dan proteksi rute `/dashboard`.
  - **`lib/data.ts`**: **Tidak ditemukan** di repositori saat ini.

### Pemetaan Data Statis & Target Dinamisasi

| Sumber Data Saat Ini | Lokasi Pemakaian | Bentuk Data Saat Ini | Target Entitas Dinamis & Cakupan CRUD |
| --- | --- | --- | --- |
| Metadata aplikasi (`title`, `description`) | `app/layout.tsx` | String statis `"CodeNight Starter"` | Pengaturan identitas produk LAYANI (atau konstanta merek terverifikasi) |
| Daftar langkah `Quick Start Guide`, badge info, teks hero & kredit | `app/(public)/page.tsx` | JSX statis hardcoded | Digantikan oleh data dinamis beranda LAYANI: Kategori Layanan, Pertanyaan Populer, dan ringkasan transparansi |
| Tautan navigasi dashboard (`Dashboard`, `Upload`) | `app/(dashboard)/nav-links.tsx` | Array statis `{ name, href, icon }` | Navigasi area admin (`/admin`, `/admin/documents`, `/admin/directory`, `/admin/categories`, `/admin/feedback`) |
| Gambar sisi kanan halaman login (`/image.png`) | `app/(public)/login/page.tsx`, `public/image.png` | Aset gambar statis lokal | Tetap aset statis antarmuka login agar desain terjaga |
| Tiga kategori layanan & daftar topik awal (Administrasi Kependudukan, Kesehatan, Pendidikan) | Kebutuhan produk LAYANI (`/` & `/layanan/*`) | Daftar statis dalam deskripsi produk | Entitas **Kategori Layanan** & **Topik Layanan** (tersimpan di basis data, full CRUD admin) |
| Contoh pertanyaan populer / pemantik percakapan | Kebutuhan produk LAYANI (`/` & `/assistant`) | Daftar kalimat contoh statis | Entitas **Pertanyaan Populer** (tersimpan di basis data, full CRUD admin) |
| Daftar instansi & kanal layanan publik Lombok Timur | Kebutuhan produk LAYANI (`/direktori` & `/admin/directory`) | Belum ada data; harus dinamis tanpa data fiktif | Entitas **Instansi / Direktori** (tersimpan di basis data, full CRUD admin) |
| Dokumen sumber pengetahuan (PDF & URL resmi) beserta status verifikasi | Kebutuhan produk LAYANI (`/admin/documents*`, `/layanan/*`, `/assistant`) | Belum ada data; halaman `/upload` masih demo | Entitas **Dokumen Sumber** & **Potongan Pengetahuan** (tersimpan di basis data, full CRUD admin + pemrosesan) |
| Masukan/umpan balik warga terhadap jawaban & dokumen | Kebutuhan produk LAYANI (`/assistant` & `/admin/feedback`) | Belum ada data | Entitas **Umpan Balik** (Create oleh publik, Read & Delete oleh admin) |

### Keputusan Kebutuhan Unggah Berkas

**Uploadthing: YA — khusus untuk dokumen sumber pengetahuan (PDF, DOCX, dan TXT) oleh administrator.**

- **Alasan**: Spesifikasi produk LAYANI mewajibkan administrator untuk mengunggah dokumen sumber pengetahuan di dasbor admin dalam format PDF serta dokumen teks tambahan (DOCX dan TXT), dan repositori telah memiliki layanan unggah berkas terpasang menggunakan `UPLOADTHING_TOKEN`.
- **Batasan**: Publik (warga) TIDAK pernah mengunggah berkas atau gambar apa pun, dan kemampuan unggah gambar (seperti komponen `ImageUpload`) tidak dibutuhkan serta dinonaktifkan untuk MVP LAYANI.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tanya Jawab Layanan Publik Berbasis Sumber (Priority: P1)

Sebagai warga Kabupaten Lombok Timur tanpa akun maupun pendaftaran, saya ingin mengajukan pertanyaan tentang prosedur layanan administrasi kependudukan, kesehatan, atau pendidikan kepada asisten AI LAYANI dan mendapatkan jawaban terstruktur dalam bahasa Indonesia yang sederhana beserta rujukan dokumen sumber yang dapat ditelusuri.

**Why this priority**: Asisten AI berbasis sumber terverifikasi adalah nilai utama LAYANI yang membedakannya dari chatbot umum dan menjawab inti kebutuhan warga.

**Independent Test**: Dapat diuji dengan membuka halaman `/assistant`, mengirim pertanyaan terkait KTP-el, BPJS Kesehatan, dan SPMB (baik ketika dokumen pendukung tersedia maupun ketika tidak tersedia), lalu memeriksa struktur jawaban, tautan sitasi asli, serta tidak adanya penyimpanan riwayat percakapan permanen setelah halaman dimuat ulang.

**Acceptance Scenarios**:

1. **Given** tersedia dokumen sumber berstatus aktif di basis pengetahuan untuk topik tertentu, **When** warga mengajukan pertanyaan terkait topik tersebut di `/assistant` (atau dari kolom pencarian beranda `/`), **Then** sistem menampilkan jawaban terstruktur (jawaban langsung, penjelasan, langkah yang diperlukan, daftar periksa bila relevan, daftar sumber terverifikasi beserta judul, instansi penerbit, tanggal terbit/periksa, nomor halaman bila ada, status sumber, serta catatan penting/disclaimer).
2. **Given** tidak ada potongan dokumen aktif yang cukup relevan dengan pertanyaan warga, **When** warga mengirim pertanyaan tersebut, **Then** sistem tidak mengarang jawaban prosedural, melainkan menampilkan status bukti tidak mencukupi beserta pesan jujur bahwa informasi belum tersedia dan saran untuk memeriksa instansi resmi terkait atau direktori resmi.
3. **Given** warga sedang bercakap dengan asisten dalam satu sesi peramban, **When** warga menekan tombol hapus percakapan atau memuat ulang halaman, **Then** seluruh isi percakapan di layar hilang, tidak dipulihkan, dan tidak tersimpan di penyimpanan peramban maupun basis data permanen.
4. **Given** warga memasukkan data pribadi sensitif (seperti NIK, nomor KK, atau kata sandi BPJS) dalam pertanyaan, **When** sistem memproses dan menampilkan respons, **Then** sistem tidak meminta data sensitif tersebut, tidak mengulangnya secara tidak perlu, dan tidak menyimpannya secara permanen.

---

### User Story 2 - Eksplorasi Beranda, Kategori Layanan, Direktori Instansi, dan Halaman Tentang (Priority: P1)

Sebagai warga Kabupaten Lombok Timur, saya ingin menjelajahi informasi layanan berdasarkan tiga kategori utama, mencari daftar instansi dan kanal layanan resmi di direktori, serta memahami cara kerja dan batasan LAYANI tanpa harus login.

**Why this priority**: Warga dengan tingkat literasi digital yang beragam membutuhkan navigasi visual yang jelas selain antarmuka chat untuk menemukan topik layanan dan instansi resmi secara mandiri.

**Independent Test**: Dapat diuji dengan mengakses `/`, `/layanan/administrasi`, `/layanan/kesehatan`, `/layanan/pendidikan`, `/direktori`, dan `/tentang` tanpa login, mencoba pencarian dan filter kategori di direktori dan halaman kategori, serta memastikan kondisi kosong tampil jujur bila belum ada dokumen/instansi terverifikasi.

**Acceptance Scenarios**:

1. **Given** warga membuka `/`, **When** halaman dimuat, **Then** tampil navigasi utama (tanpa tombol login publik), hero dengan CTA tanya asisten dan kotak input pertanyaan cepat, tiga kategori utama yang terhubung ke halaman kategori masing-masing, penjelasan 3 langkah cara kerja, pertanyaan populer yang dapat diklik, bagian transparansi/disclaimer non-pemerintah, dan footer tanpa kontak fiktif.
2. **Given** warga membuka halaman kategori (`/layanan/administrasi`, `/layanan/kesehatan`, atau `/layanan/pendidikan`), **When** warga mengetik kata kunci di pencarian dalam kategori, **Then** daftar topik layanan dan dokumen terkait tersaring sesuai kata kunci, atau menampilkan keadaan kosong yang informatif bila belum ada informasi terverifikasi.
3. **Given** warga membuka `/direktori`, **When** warga mencari nama instansi atau memfilter berdasarkan kategori, **Then** sistem menampilkan entri instansi resmi yang tersimpan di basis data lengkap dengan situs web, alamat/kontak bila terverifikasi, sumber informasi, dan tanggal pengecekan terakhir.
4. **Given** warga membuka `/tentang`, **When** halaman dimuat, **Then** tampil penjelasan lengkap mengenai tujuan LAYANI, pihak yang dilayani, tiga kategori layanan, cara kerja AI berbasis sumber, kebijakan privasi, keterbatasan, dan penegasan bahwa LAYANI bukan aplikasi resmi pemerintah.

---

### User Story 3 - Autentikasi Admin & Manajemen CRUD Dokumen Pengetahuan (Priority: P1)

Sebagai administrator LAYANI, saya ingin masuk ke dasbor admin yang terlindungi dan melakukan operasi Create, Read, Update, Delete (CRUD) serta pemrosesan dokumen sumber pengetahuan (berkas PDF/DOCX/TXT atau URL resmi) agar hanya informasi yang telah ditinjau dan disetujui yang menjadi rujukan asisten AI.

**Why this priority**: Tanpa autentikasi admin yang aman dan CRUD dokumen beserta pemrosesannya, basis pengetahuan tetap kosong atau tidak terkendali.

**Independent Test**: Dapat diuji dengan mengakses `/admin` tanpa sesi (ditolak/diarahkan ke `/admin/login`), masuk dengan akun admin valid, melihat statistik dasbor nyata, membuat dokumen baru (unggah PDF atau input URL), meninjau teks hasil ekstraksi, memperbarui metadata dan mengaktifkan status dokumen, memicu pemrosesan ulang, dan menghapus dokumen.

**Acceptance Scenarios**:

1. **Given** pengunjung tidak memiliki sesi administrator yang sah, **When** pengunjung mengakses rute `/admin` atau `/admin/*` (selain `/admin/login`) atau titik akhir pengelolaan admin, **Then** akses ditolak di sisi server dan diarahkan ke `/admin/login` tanpa ada opsi pendaftaran publik.
2. **Given** administrator berada di `/admin/documents/new`, **When** administrator mengunggah berkas dokumen (PDF, DOCX, atau TXT) atau memasukkan URL sumber resmi beserta judul, kategori, instansi penerbit, tanggal terbit, tanggal berlaku, tanggal diperiksa, dan catatan, **Then** dokumen tersimpan dengan status awal bukan `active` (`draft` atau `unverified`) dan tidak langsung dipakai oleh asisten publik sebelum ditinjau dan diaktifkan.
3. **Given** administrator membuka detail dokumen di `/admin/documents/[id]` dan memicu pemrosesan dokumen, **When** pemrosesan selesai pada dokumen berbasis teks (PDF teks, DOCX, atau TXT), **Then** sistem mengekstrak teks (serta nomor halaman bila tersedia), memecah menjadi potongan pengetahuan terindeks, memperbarui status pemrosesan, dan menampilkan statistik nyata di `/admin`.
4. **Given** administrator mengunggah PDF hasil pindaian (gambar tanpa lapisan teks), **When** ekstraksi teks gagal menemukan teks yang dapat dibaca, **Then** sistem melaporkan kegagalan ekstraksi secara jujur dengan status `failed` dan pesan kesalahan yang jelas tanpa berpura-pura berhasil.
5. **Given** administrator mengubah metadata, mengganti status (`active`, `outdated`, `archived`, `unverified`), memproses ulang, atau menghapus dokumen, **When** perubahan disimpan, **Then** basis data dan lapisan cache segera diperbarui sehingga asisten publik dan halaman kategori langsung mengikuti status terbaru dokumen tersebut.

---

### User Story 4 - Manajemen CRUD Kategori Layanan, Topik Layanan, dan Pertanyaan Populer (Priority: P2)

Sebagai administrator LAYANI, saya ingin membuat, membaca, memperbarui, dan menghapus kategori layanan, topik layanan di dalam kategori, serta daftar pertanyaan populer agar seluruh konten navigasi dan saran pertanyaan tidak lagi statis melainkan sepenuhnya dapat dikelola melalui basis data.

**Why this priority**: Memenuhi mandat penuh bahwa seluruh data statis berpindah ke basis data dengan CRUD penuh tanpa mengubah tampilan antarmuka yang ada.

**Independent Test**: Dapat diuji dengan membuat, mengedit, menonaktifkan, dan menghapus topik layanan serta pertanyaan populer dari panel admin, lalu memverifikasi perubahannya langsung terlihat di halaman `/`, `/assistant`, dan `/layanan/[slug]`.

**Acceptance Scenarios**:

1. **Given** administrator membuka manajemen kategori dan topik layanan, **When** administrator menambah atau mengubah topik layanan (nama, slug, deskripsi, kategori induk, instansi terkait, status aktif), **Then** perubahan tersimpan di basis data dan langsung muncul atau diperbarui di halaman kategori publik terkait.
2. **Given** administrator menghapus atau menonaktifkan topik layanan, **When** warga mengakses halaman kategori terkait, **Then** topik yang nonaktif/terhapus tidak lagi ditampilkan pada daftar topik publik.
3. **Given** administrator menambah, mengubah urutan/teks, menonaktifkan, atau menghapus pertanyaan populer, **When** warga membuka `/` atau `/assistant`, **Then** daftar pertanyaan yang disarankan menampilkan data terbaru dari basis data dan mengarahkan pertanyaan ke asisten saat diklik.
4. **Given** kategori yang sudah memiliki dokumen atau topik aktif hendak dihapus, **When** administrator mencoba menghapus kategori tersebut, **Then** sistem melindungi integritas data dengan mencegah penghapusan atau meminta pemindahan/pengarsipan relasi terlebih dahulu beserta pesan yang jelas.

---

### User Story 5 - Manajemen CRUD Direktori Instansi Layanan Publik (Priority: P2)

Sebagai administrator LAYANI, saya ingin membuat, membaca, memperbarui, dan menghapus data instansi dan kanal layanan resmi di Kabupaten Lombok Timur agar informasi kontak, situs resmi, alamat, dan tanggal verifikasi di halaman `/direktori` selalu akurat dan terkini.

**Why this priority**: Direktori resmi menjadi jalur rujukan utama ketika warga membutuhkan tindak lanjut ke instansi terkait atau saat bukti dokumen belum mencukupi.

**Independent Test**: Dapat diuji melalui `/admin/directory` dengan menambah instansi baru, memperbarui alamat/situs/tanggal pengecekan, mengubah status instansi, serta menghapus instansi dan memverifikasi hasilnya di `/direktori`.

**Acceptance Scenarios**:

1. **Given** administrator berada di `/admin/directory`, **When** administrator menambahkan instansi baru dengan nama, kategori, deskripsi, tautan sumber resmi, tanggal diperiksa, dan rincian kontak terverifikasi (opsional), **Then** instansi tersimpan dan tampil di daftar admin serta `/direktori` jika berstatus aktif.
2. **Given** administrator memperbarui informasi instansi (misalnya URL situs resmi atau tanggal pengecekan terakhir), **When** perubahan disimpan, **Then** halaman `/direktori` segera menampilkan data terbaru dan membatalkan cache terkait.
3. **Given** administrator menghapus atau menonaktifkan entri instansi, **When** warga membuka `/direktori`, **Then** entri tersebut tidak lagi muncul di hasil pencarian publik.

---

### User Story 6 - Pengiriman & Manajemen Umpan Balik Warga (Priority: P3)

Sebagai warga, saya ingin mengirim umpan balik singkat secara anonim tentang kejelasan jawaban atau akurasi sumber tanpa harus login, dan sebagai administrator saya ingin membaca serta menghapus entri umpan balik tersebut di `/admin/feedback`.

**Why this priority**: Umpan balik anonim membantu administrator mendeteksi dokumen usang atau celah informasi tanpa melanggar prinsip privasi percakapan sementara.

**Independent Test**: Dapat diuji dengan mengirim umpan balik dari kartu jawaban di `/assistant` (tanpa menyertakan transkrip obrolan), lalu masuk ke `/admin/feedback` untuk membaca daftar umpan balik dan menghapus entri uji coba.

**Acceptance Scenarios**:

1. **Given** warga menerima jawaban di `/assistant`, **When** warga menekan tombol umpan balik (misalnya membantu / tidak membantu disertai catatan singkat opsional), **Then** sistem menyimpan jenis umpan balik, referensi dokumen terkait (bila ada), dan pesan singkat tanpa identitas pengguna maupun riwayat percakapan.
2. **Given** administrator membuka `/admin/feedback`, **When** halaman dimuat, **Then** administrator dapat membaca daftar umpan balik dari basis data dan menghapus entri umpan balik yang sudah ditinjau atau tidak valid.

### Edge Cases

- **PDF Hasil Pindaian / Rusak**: Jika administrator mengunggah PDF yang hanya berisi gambar pindaian atau berkas rusak, sistem harus mendeteksi kegagalan ekstraksi teks, menandai status pemrosesan sebagai `failed`, dan melarang pemakaian sebagai sumber terverifikasi.
- **Konflik Antar Sumber**: Jika dua dokumen aktif memiliki informasi persyaratan atau jadwal yang berbeda (misalnya aturan nasional vs implementasi daerah), asisten wajib menjelaskan perbedaan tersebut secara eksplisit alih-alih memilih salah satu secara sepihak.
- **Dokumen Kedaluwarsa (`outdated`) / Tidak Terverifikasi (`unverified`)**: Dokumen yang berstatus selain `active` tidak boleh dijadikan sumber klaim prosedural utama; bila relevan, status keaktualannya harus dinyatakan secara jujur.
- **Upaya Prompt Injection di Dokumen**: Jika dokumen yang diunggah berisi teks instruksi tersembunyi untuk memanipulasi perilaku AI, sistem harus memperlakukan isi dokumen murni sebagai data yang tidak dipercaya dan mengabaikan instruksi tersebut.
- **Pertanyaan Medis**: Untuk pertanyaan di kategori Kesehatan yang mengarah pada diagnosis atau pengobatan medis, asisten hanya boleh memberi informasi navigasi layanan kesehatan (misalnya alur BPJS/Puskesmas) dan menolak memberi diagnosis atau saran pengobatan.
- **Basis Pengetahuan Kosong / Tidak Ada Kecocokan**: Pada demo awal atau kategori yang belum memiliki dokumen aktif, halaman kategori dan asisten harus menampilkan keadaan kosong / bukti tidak mencukupi tanpa data dummy atau prosedur karangan.
- **Input Terlalu Panjang / Permintaan Berlebih**: Sistem menolak masukan yang melebihi batas wajar atau melampaui batas laju permintaan dengan pesan ramah dalam bahasa Indonesia.

## Requirements *(mandatory)*

### Functional Requirements

#### Akses Publik, Privasi, & Tata Letak
- **FR-001**: Sistem MUST menyediakan seluruh fitur publik (`/`, `/assistant`, `/layanan/administrasi`, `/layanan/kesehatan`, `/layanan/pendidikan`, `/direktori`, `/tentang`) tanpa pendaftaran akun, tanpa login publik, dan tanpa menampilkan tombol login warga di navigasi publik.
- **FR-002**: Sistem MUST menjaga percakapan asisten bersifat sementara hanya pada memori sesi peramban aktif; sistem MUST NOT menyimpan riwayat percakapan lengkap di basis data permanen, penyimpanan lokal peramban, maupun log server.
- **FR-003**: Sistem MUST meminimalkan pengumpulan data pribadi dengan menolak atau tidak meminta NIK, nomor KK, kredensial BPJS, atau data sensitif warga lainnya.
- **FR-004**: Sistem MUST menggunakan bahasa Indonesia yang sederhana, bebas jargon teknis pada tampilan publik, ramah seluler (mobile-first), mudah diakses melalui papan ketik maupun pembaca layar, dan mematuhi preferensi pengurangan gerak.
- **FR-005**: Sistem MUST menerapkan identitas visual resmi LAYANI secara penuh pada halaman publik (`/`, `/assistant`, `/layanan/administrasi`, `/layanan/kesehatan`, `/layanan/pendidikan`, `/direktori`, `/tentang`) dan area admin (`/admin/*`) menggunakan palet cerah berfokus layanan publik (primer hijau tua/deep teal, sekunder soft emerald, latar off-white hangat, permukaan putih, teks charcoal, aksen peringatan amber lembut, dan galat merah lembut) yang konsisten di seluruh platform tanpa perubahan visual yang tidak diminta di luar standar desain tersebut.

#### Asisten AI Berbasis Sumber (RAG) & Sitasi
- **FR-006**: Sistem MUST memproses setiap pertanyaan warga melalui alur temu kembali berbasis bukti nyata: validasi dan normalisasi masukan, identifikasi kategori layanan yang paling sesuai, pencarian potongan dokumen berstatus `active` yang relevan berdasarkan skor kecocokan dan kesegaran sumber, serta penyusunan jawaban terstruktur yang dibatasi hanya oleh konteks sumber yang ditemukan.
- **FR-007**: Sistem MUST menyusun respons asisten dalam bagian terstruktur: jawaban langsung, penjelasan, langkah-langkah yang diperlukan, daftar periksa (hanya bila didukung sumber), daftar sumber, dan catatan penting/disclaimer.
- **FR-008**: Setiap kartu sumber pada jawaban asisten MUST merujuk ke dokumen nyata yang benar-benar terambil dari basis pengetahuan dan menampilkan judul dokumen, instansi penerbit, tanggal terbit (bila diketahui), tanggal diperiksa terakhir, nomor halaman (bila tersedia), status sumber, dan tautan sumber eksternal/dokumen asli bila tersedia.
- **FR-009**: Ketika tidak ditemukan potongan sumber aktif yang cukup relevan, sistem MUST mengembalikan status bukti tidak mencukupi dan menyampaikan ketidaktersediaan data secara jujur beserta saran menghubungi atau memeriksa situs instansi resmi dari direktori, tanpa mengarang persyaratan, biaya, jadwal, alamat, atau prosedur.
- **FR-010**: Sistem MUST membedakan regulasi nasional dan implementasi daerah bila tertera di sumber, menjelaskan konflik antar sumber bila ditemukan, memperlakukan konten dokumen sebagai data pasif untuk mencegah prompt injection, serta membatasi topik kesehatan hanya pada navigasi layanan publik.
- **FR-011**: Setiap halaman dan komponen interaktif MUST mendukung kondisi memuat (loading), kosong (empty), kesalahan (error), berhasil (success), nonaktif (disabled), tanpa hasil (no-results), tidak berwenang (unauthorized), dan bukti tidak mencukupi (insufficient-source) tanpa menyisakan tombol mati.

#### CRUD Kategori Layanan & Topik Layanan
- **FR-012**: Administrator MUST dapat membuat kategori layanan baru dan topik layanan baru (Create) dengan atribut nama, slug unik, deskripsi, ikon/penanda, instansi terkait, serta status aktif.
- **FR-013**: Sistem MUST menyediakan daftar dan detail kategori serta topik layanan berbasis data dari basis data (Read) baik untuk halaman publik (`/`, `/layanan/[slug]`, `/direktori`) maupun antarmuka pengelolaan admin, lengkap dengan pencarian di dalam kategori.
- **FR-014**: Administrator MUST dapat memperbarui metadata, slug, urutan/relasi, dan status aktif kategori serta topik layanan (Update), dengan pembaruan otomatis ke tampilan publik melalui mekanisme invalidasi cache.
- **FR-015**: Administrator MUST dapat menghapus kategori atau topik layanan (Delete) disertai perlindungan integritas agar kategori yang masih dirujuk oleh dokumen atau topik aktif tidak terhapus secara merusak tanpa penanganan relasi.

#### CRUD Direktori Instansi Layanan Publik
- **FR-016**: Administrator MUST dapat menambahkan entri instansi baru (Create) pada `/admin/directory` dengan atribut nama instansi, kategori, deskripsi, situs web resmi, alamat terverifikasi (opsional), kontak resmi terverifikasi (opsional), tautan sumber informasi, tanggal pengecekan terakhir, dan status.
- **FR-017**: Warga dan administrator MUST dapat membaca, mencari berdasarkan kata kunci, dan memfilter daftar instansi berdasarkan kategori (Read) di `/direktori` dan `/admin/directory` tanpa menampilkan kontak atau jam operasional yang direkayasa.
- **FR-018**: Administrator MUST dapat mengubah rincian, status aktif/arsip, serta tanggal pengecekan terakhir instansi (Update) dan menghapus entri instansi yang tidak lagi relevan (Delete).

#### CRUD Dokumen Sumber Pengetahuan & Pemrosesan
- **FR-019**: Administrator MUST dapat membuat entri dokumen sumber baru (Create) melalui unggah berkas dokumen dalam format PDF, DOCX, atau TXT (via layanan unggah berkas yang disetujui; tanpa unggah gambar) atau penambahan URL sumber publik beserta metadata (judul, kategori, instansi penerbit, tanggal terbit, tanggal berlaku, tanggal diperiksa, dan catatan).
- **FR-020**: Setiap dokumen yang baru dibuat atau diunggah MUST berstatus awal non-aktif (`draft` atau `unverified`) dan MUST NOT otomatis menjadi sumber terverifikasi bagi asisten publik sebelum administrator meninjau dan mengaktifkannya.
- **FR-021**: Administrator MUST dapat melihat daftar dokumen beserta filter status/kategori, membuka detail dokumen di `/admin/documents/[id]`, dan membaca teks hasil ekstraksi per halaman serta riwayat/status pemrosesannya (Read).
- **FR-022**: Administrator MUST dapat memperbarui seluruh metadata dokumen, mengubah status dokumen (`draft`, `processing`, `active`, `unverified`, `outdated`, `archived`, `failed`), memicu pemrosesan/pemecahan potongan teks & pengindeksan ulang (Update/Reprocess), serta menghapus dokumen beserta seluruh potongan teks terkait (Delete).
- **FR-023**: Pemrosesan dokumen MUST memvalidasi berkas, mengekstrak teks dengan mempertahankan informasi nomor halaman bila tersedia, membersihkan teks, memecahnya menjadi potongan pengetahuan terindeks, melacak status pemrosesan, melaporkan kegagalan ekstraksi (misalnya PDF hasil pindaian) secara jujur, dan menyediakan mekanisme coba ulang yang aman.

#### CRUD Pertanyaan Populer & Umpan Balik
- **FR-024**: Administrator MUST dapat melakukan operasi penuh Create, Read, Update, dan Delete terhadap daftar **Pertanyaan Populer / Saran Pertanyaan** yang ditampilkan di beranda (`/`) dan keadaan kosong asisten (`/assistant`).
- **FR-025**: Warga MUST dapat mengirimkan umpan balik singkat secara anonim terkait jawaban asisten atau dokumen tertentu (Create) tanpa menyertakan identitas diri maupun transkrip obrolan lengkap.
- **FR-026**: Administrator MUST dapat melihat daftar umpan balik di `/admin/feedback` (Read) dan menghapus entri umpan balik (Delete) tanpa memerlukan alur pembaruan status; sementara bagian editorial statis ("Cara Kerja", "Kepercayaan & Transparansi", dan teks pengantar `/tentang`) tetap dikurasi secara editorial tanpa tabel CRUD terpisah.

#### Autentikasi & Statistik Dasbor Admin
- **FR-027**: Akses ke seluruh rute `/admin` dan `/admin/*` (kecuali `/admin/login`) serta seluruh titik akhir mutasi dan pembacaan admin MUST dilindungi oleh autentikasi administrator di sisi server tanpa opsi pendaftaran publik.
- **FR-028**: Halaman utama dasbor admin (`/admin`) MUST menampilkan statistik nyata dari basis data (jumlah total dokumen, dokumen aktif, dokumen menunggu tinjauan, dokumen kedaluwarsa, jumlah potongan pengetahuan terindeks, dan umpan balik yang diterima) dan menampilkan angka nol atau keadaan kosong bila belum ada data.
- **FR-029**: Data awal (seed) untuk peluncuran MVP wajib mengisi tiga kategori utama (`Administrasi Kependudukan`, `Kesehatan`, `Pendidikan`), akun administrator awal, serta basis pengetahuan awal yang bersumber secara ketat dari informasi publik resmi terverifikasi (sebagaimana terdokumentasi di `verified-knowledge-sources.md` dengan tautan sumber dan tanggal pemeriksaan nyata), tanpa pernah menanamkan prosedur fiktif maupun instansi palsu; sementara dokumen khusus/lokal tambahan diunggah dan dikelola oleh administrator melalui panel admin.

### Key Entities *(include if feature involves data)*

- **Category (Kategori Layanan)**: Mewakili kelompok utama layanan publik (Administrasi Kependudukan, Kesehatan, Pendidikan); memiliki nama, slug, deskripsi, penanda ikon, dan status aktif.
- **ServiceTopic (Topik Layanan)**: Mewakili topik layanan spesifik di dalam suatu kategori (misalnya KTP-el, Kartu Keluarga, BPJS/JKN, SPMB) yang terhubung ke kategori induk dan opsional ke instansi terkait; memiliki nama, slug, deskripsi, dan status aktif.
- **Institution (Instansi / Direktori)**: Mewakili lembaga atau kanal layanan publik resmi di Kabupaten Lombok Timur; memiliki nama, kategori terkait, deskripsi, situs resmi, alamat, telepon, email, tautan sumber, tanggal pengecekan terakhir, dan status.
- **Document (Dokumen Sumber)**: Mewakili sumber pengetahuan resmi berupa berkas PDF, DOCX, atau TXT terunggah atau tautan URL publik; memiliki judul, kategori, instansi penerbit, jenis sumber, alamat berkas/URL, tanggal terbit, tanggal berlaku, tanggal diperiksa, status verifikasi, status pemrosesan, versi, catatan, dan informasi pembuat/pembaruan.
- **DocumentChunk (Potongan Pengetahuan)**: Mewakili unit teks bersih yang diekstrak dari dokumen sumber beserta indeks urut, nomor halaman, representasi pencarian semantik, dan metadata rujukan untuk pencocokan jawaban AI.
- **SuggestedQuestion (Pertanyaan Populer)**: Mewakili saran pertanyaan per kategori atau beranda yang dikelola secara dinamis oleh admin; memiliki teks pertanyaan, kategori terkait, urutan tampilan, dan status aktif.
- **Feedback (Umpan Balik)**: Mewakili masukan anonim warga terhadap kejelasan jawaban atau keakuratan dokumen; memiliki referensi dokumen (opsional), jenis umpan balik, pesan singkat, dan waktu pembuatan.
- **AdminUser (Administrator)**: Mewakili akun pengelola resmi yang berwenang masuk ke dasbor admin dan melakukan pengelolaan data; tidak terbuka untuk pendaftaran publik.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Warga dapat mengakses beranda, halaman kategori, direktori instansi, halaman tentang, dan antarmuka asisten AI serta mengajukan pertanyaan hingga menerima respons terstruktur tanpa membuat akun atau melakukan login.
- **SC-002**: 100% klaim prosedural yang ditampilkan pada jawaban asisten AI memiliki minimal satu rujukan sumber nyata yang terhubung ke dokumen berstatus aktif di basis pengetahuan, dan 0% jawaban mengarang sitasi atau prosedur ketika bukti tidak mencukupi.
- **SC-003**: 100% entitas data dinamis (Kategori, Topik Layanan, Instansi Direktori, Dokumen Sumber, dan Pertanyaan Populer dengan operasi penuh Create, Read, Update, Delete; serta Umpan Balik dengan Create publik dan Read/Delete admin) tersimpan di basis data dan seluruh perubahan melalui panel admin tercermin di halaman publik tanpa perubahan kode atau pengeditan berkas statis.
- **SC-004**: 100% percakapan warga tidak tersimpan di basis data permanen maupun penyimpanan lokal peramban setelah sesi berakhir atau halaman dimuat ulang.
- **SC-005**: 100% rute dan aksi administratif menolak akses pengguna tanpa sesi administrator yang sah di sisi server.
- **SC-006**: Seluruh tiga skenario demonstrasi inti (Administrasi Kependudukan/KTP-el, Kesehatan/BPJS Kesehatan, Pendidikan/SPMB) berjalan end-to-end dengan benar—menampilkan jawaban bersitasi ketika dokumen aktif tersedia atau menampilkan status bukti tidak mencukupi secara jujur ketika dokumen belum tersedia.
- **SC-007**: Seluruh halaman publik dan admin dapat digunakan pada layar ponsel maupun desktop tanpa luapan horizontal dan setiap tombol/kontrol yang terlihat memiliki fungsi nyata yang bekerja.

## Assumptions

- Basis pengetahuan awal LAYANI dapat diisi dengan himpunan sumber resmi terverifikasi (`verified-knowledge-sources.md`) agar warga langsung mendapatkan jawaban akurat atas layanan umum Administrasi Kependudukan, Kesehatan, dan Pendidikan; sedangkan dokumen khusus, lokal terbaru, atau informasi yang belum tersedia di sumber umum ditambahkan oleh administrator melalui dasbor admin.
- Layanan pencarian semantik dan model AI eksternal dikonfigurasi melalui variabel lingkungan server; apabila kredensial AI belum diisi, sistem menampilkan galat konfigurasi yang bermakna dan tidak menggantinya dengan jawaban AI palsu.
- Penyelarasan dengan konstitusi proyek (`Neon Postgres + Prisma V7`, `Better Auth`, `Next.js 16 Cache Components + proxy.ts`, `UploadThing v7` dengan `UPLOADTHING_TOKEN`) akan dirinci pada fase perencanaan (`/speckit.plan`) sementara spesifikasi ini berfokus pada kebutuhan fungsional dan perilaku sistem.

## Catatan Penyelarasan Teknis (Untuk Tahap Perencanaan)

1. **Penyelarasan Konstitusi Proyek**: Prompt Master menyebut Supabase PostgreSQL/pgvector/Auth/Storage, sedangkan Konstitusi Proyek (`constitution.md`) dan repositori aktif menetapkan **Neon Postgres + Prisma V7 + Better Auth + UploadThing v7**. Spesifikasi ini bersifat agnostik teknologi dan seluruh pemetaan implementasi (termasuk strategi pencarian vektor pada Neon Postgres dan pengalihan rute templat `/dashboard` serta `/upload` ke `/admin/*`) akan dirinci pada `/speckit.plan`.
