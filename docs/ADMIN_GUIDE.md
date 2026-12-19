# Admin Guide: LAYANI MVP

## Masuk ke Panel Admin

1. Buka `/admin/login`. Pendaftaran publik dinonaktifkan (`disableSignUp: true`), sehingga hanya akun administrator yang disiapkan oleh seed atau admin lain yang dapat masuk.
2. Setelah login, Anda diarahkan ke `/admin` yang menampilkan statistik nyata dari basis data (total dokumen, dokumen aktif, menunggu tinjauan, kedaluwarsa, chunk terindeks, dan umpan balik masuk).

## Mengelola Dokumen Pengetahuan (`/admin/documents`)

1. Klik **Tambah Dokumen** (`/admin/documents/new`).
2. Pilih sumber **Unggah Berkas** (`PDF`, `DOCX`, `TXT` maks. `16MB`) atau **URL Resmi** (`https://...`), lalu lengkapi judul, kategori, instansi penerbit (opsional), tanggal terbit/berlaku, tanggal diperiksa, dan catatan.
3. Dokumen baru tersimpan sebagai `DRAFT` / `PENDING` sehingga **tidak otomatis tampil** ke publik sebelum Anda tinjau.
4. Di `/admin/documents/[id]`, klik **Proses & Indeks Teks**:
   - Sistem mengekstrak teks per halaman, memecahnya menjadi chunk, dan membuat embedding `pgvector`.
   - Jika Anda mengunggah PDF hasil pindaian (gambar tanpa lapisan teks), status berubah menjadi `FAILED` secara jujur dengan pesan kesalahan yang jelas.
5. Tinjau teks hasil ekstraksi pada tab pratinjau, ubah status verifikasi menjadi `ACTIVE` lalu simpan agar dokumen mulai menjadi rujukan asisten AI dan tampil di halaman kategori terkait.
6. Anda dapat mengubah status menjadi `OUTDATED` atau `ARCHIVED` kapan saja, memproses ulang setelah pembaruan, atau menghapus dokumen (file di UploadThing ikut dihapus otomatis).

## Mengelola Kategori, Topik & Pertanyaan Populer (`/admin/categories`)

- **Tab Kategori**: Tambah, ubah, atau nonaktifkan kategori layanan. Kategori yang masih memiliki topik, instansi, atau dokumen terkait dilindungi dari penghapusan.
- **Tab Topik Layanan**: Kelola subtopik layanan yang muncul pada kartu beranda dan `/layanan/[slug]`.
- **Tab Pertanyaan Populer**: Kelola pertanyaan saran yang muncul di beranda dan keadaan awal `/assistant`.

## Mengelola Direktori Instansi (`/admin/directory`)

Tambahkan, perbarui, arsipkan, atau hapus instansi resmi Lombok Timur. Hanya masukkan nomor telepon, email, atau alamat yang benar-benar terverifikasi pada sumber resmi, serta catat `sourceUrl` dan `lastCheckedAt`.

## Meninjau Umpan Balik Warga (`/admin/feedback`)

Baca masukan anonim warga (tanpa identitas maupun transkrip obrolan) beserta tautan dokumen terkait bila ada, dan hapus masukan yang telah ditinjau.
