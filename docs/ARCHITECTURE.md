# Architecture: LAYANI MVP

## Ikhtisar Arsitektur

LAYANI dibangun di atas **Next.js 16 App Router** dengan fitur `cacheComponents: true` aktif di `next.config.ts`, tanpa direktori `src/`.

```text
app/
├── (public)/                 # Rute publik tanpa autentikasi
│   ├── page.tsx              # Beranda LAYANI
│   ├── assistant/page.tsx    # Asisten AI sesi sementara
│   ├── layanan/[slug]/       # Eksplorasi per kategori layanan
│   ├── direktori/page.tsx    # Direktori instansi resmi
│   └── tentang/page.tsx      # Informasi platform, privasi & disclaimer
├── (admin)/admin/
│   ├── login/page.tsx        # Halaman masuk khusus administrator
│   └── (protected)/          # Shell admin + <Suspense> guard sesi/role
│       ├── page.tsx          # Statistik nyata dasbor
│       ├── documents/        # Daftar, buat & tinjau/proses dokumen
│       ├── directory/        # CRUD instansi direktori
│       ├── categories/       # CRUD kategori, topik & pertanyaan populer
│       └── feedback/         # Daftar & hapus umpan balik anonim
└── api/                      # Route Handlers publik & admin
```

## Lapisan Cache & Revalidasi (`"use cache"`)

- **Data Access Layer (`lib/dal/*`)**: Seluruh pembacaan data yang dapat di-cache (`categories.ts`, `directory.ts`, `documents.ts`, `questions.ts`, `admin.ts`) menandai fungsi async dengan `"use cache"`, `cacheLife("hours" | "minutes")`, dan `cacheTag(...)`.
- **Invalidasi Instan pada Mutasi Admin**:
  - **Server Actions (`lib/actions/*`)**: Menggunakan `updateTag(...)` agar admin langsung melihat hasil perubahan (*read-your-own-writes*).
  - **Route Handlers (`app/api/*`)**: Menggunakan `revalidateTag(tag, "max")`.
- **Pembacaan Sesi Admin**: `auth.api.getSession({ headers: await headers() })` hanya dipanggil di dalam boundary `<Suspense>` atau pada handler dinamis—tidak pernah di dalam scope `"use cache"`, dan tanpa `force-static` / `force-dynamic`.

## Request Interception (`proxy.ts`)

`proxy.ts` menggantikan `middleware.ts` untuk:
- Menangani header CORS `/api/*` berdasarkan `BETTER_AUTH_URL` dan `NEXT_PUBLIC_APP_URL`.
- Mengalihkan rute templat lama (`/dashboard` -> `/admin`, `/upload` -> `/admin/documents/new`, `/login` -> `/admin/login`).
- Melakukan redirect optimistik ke `/admin/login` untuk `/admin/*` jika sesi admin tidak valid. Otorisasi penuh tetap ditegakkan di sisi server oleh `requireAdminSession` dan `getAdminSession`.

## Keamanan & UploadThing v7

- **Better Auth (`lib/auth.ts`)**: `prismaAdapter(prisma, { provider: "postgresql" })`, `emailAndPassword: { enabled: true, disableSignUp: true }`, plugin `admin()`, `multiSession()`, dan `nextCookies()` pada urutan terakhir.
- **UploadThing v7 (`lib/uploadthing.ts`)**: Dikonfigurasi menggunakan `UPLOADTHING_TOKEN` saja dengan satu endpoint `documentUploader` (`pdf`, `text/plain`, `.docx`, maks. `16MB`) khusus sesi ber-role `"admin"`. Penghapusan dokumen memanggil `utapi.deleteFiles(fileKey)` untuk membersihkan berkas remote.
