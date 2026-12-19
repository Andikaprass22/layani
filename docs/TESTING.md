# Testing Guide: LAYANI MVP

## Pengujian Otomatis (`bun test`)

Jalankan seluruh pengujian otomatis unit/integrasi melalui Bun:

```bash
bun test
bun run typecheck
bun run lint
bun run build
```

Cakupan pengujian saat ini:
- **`tests/rag-and-privacy.test.ts`**:
  - Deteksi kategori layanan (`administrasi`, `kesehatan`, `pendidikan`) dan prioritas kategori eksplisit.
  - Penolakan chunk berstatus non-`ACTIVE` maupun skor di bawah ambang relevansi oleh *sufficiency gate*.
  - Pembuangan ID sitasi yang tidak berasal dari hasil retrieval aktif (anti-halusinasi sitasi).
  - Status `insufficient_evidence` yang jujur beserta saran tautan direktori resmi.
  - Pemisahan pesan basa-basi (`isCasualConversation`) dari pertanyaan prosedural (`KTP-el`, `BPJS Kesehatan`).
  - Jaminan privasi percakapan: tidak ada tabel percakapan di `prisma/schema.prisma` dan tidak ada `localStorage`, `sessionStorage`, atau `indexedDB` di `AssistantClient.tsx`.
- **`tests/admin-auth-and-docs.test.ts`**:
  - Penolakan jujur atas PDF kosong/rusak tanpa memalsukan keberhasilan OCR.
  - Ekstraksi teks UTF-8 dan pemecahan chunk per halaman dengan preservasi `pageNumber`.
  - Perlindungan SSRF pada pengambilan konten URL jarak jauh.
  - Validasi schema dokumen (`FILE` vs `URL`) dan status verifikasi.
  - Verifikasi bahwa Server Actions & guard admin mewajibkan `role === "admin"`, `DRAFT` awal, serta pemrosesan `COMPLETED` sebelum aktivasi.

## Skenario Uji End-to-End Manual

1. **Publik tanpa login**: Akses `/`, `/layanan/administrasi`, `/layanan/kesehatan`, `/layanan/pendidikan`, `/direktori`, dan `/tentang` pada layar ponsel dan desktop (cek responsivitas dan tidak ada tombol login warga).
2. **Tiga skenario demonstrasi `/assistant`**:
   - *Kependudukan*: `"Bagaimana cara mengurus KTP-el di Lombok Timur?"` -> jawaban terstruktur + sitasi Dukcapil.
   - *Kesehatan*: `"Bagaimana cara mengetahui status kepesertaan BPJS Kesehatan?"` -> kanal resmi tanpa meminta kredensial BPJS.
   - *Pendidikan*: `"Apa saja jalur pendaftaran murid baru?"` -> penjelasan SPMB beserta sumber pendukung.
3. **Privasi sesi**: Muat ulang halaman `/assistant` setelah chat -> riwayat percakapan tidak dipulihkan.
4. **Admin CRUD & Dokumen**: Login `/admin/login`, unggah PDF teks & PDF pindaian di `/admin/documents/new`, cek status `FAILED` jujur pada PDF pindaian, aktifkan dokumen valid, uji CRUD kategori/topik/pertanyaan di `/admin/categories`, instansi di `/admin/directory`, serta kirim dan hapus umpan balik anonim di `/assistant` -> `/admin/feedback`.
