import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { generateQueryEmbedding } from "../lib/ai/gemini";
import { chunkExtractedPages } from "../lib/documents/chunker";

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const CHECKED_DATE = new Date("2026-12-19T00:00:00.000Z");

type SeedInstitution = {
  categorySlug: string;
  name: string;
  description: string;
  website: string | null;
  address: string | null;
  sourceUrl: string;
};

const BASELINE_INSTITUTIONS: SeedInstitution[] = [
  {
    categorySlug: "administrasi",
    name: "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    description:
      "Instansi pengelola administrasi kependudukan dan pencatatan sipil di Kabupaten Lombok Timur, termasuk layanan online BAKSO untuk KTP-el, KK, KIA, dan akta.",
    website:
      "https://portal.lomboktimurkab.go.id/statis-59-dinas-kependudukan-dan-pencatatan-sipil-dukcapil.html",
    address: null,
    sourceUrl:
      "https://portal.lomboktimurkab.go.id/statis-59-dinas-kependudukan-dan-pencatatan-sipil-dukcapil.html",
  },
  {
    categorySlug: "kesehatan",
    name: "Dinas Kesehatan Kabupaten Lombok Timur",
    description:
      "Instansi penyelenggara urusan kesehatan daerah, pembinaan Puskesmas kecamatan, serta pelaksanaan Program UHC dan Cek Kesehatan Gratis di Kabupaten Lombok Timur.",
    website: "https://dikes.lomboktimurkab.go.id",
    address: null,
    sourceUrl: "https://dikes.lomboktimurkab.go.id",
  },
  {
    categorySlug: "kesehatan",
    name: "BPJS Kesehatan Cabang Selong",
    description:
      "Kantor cabang penyelenggara Program Jaminan Kesehatan Nasional (JKN) wilayah Kabupaten Lombok Timur untuk pendaftaran, perubahan data, dan pengecekan status kepesertaan.",
    website: "https://www.bpjs-kesehatan.go.id",
    address: "Jl. Prof. M. Yamin No. 41, Selong, Kabupaten Lombok Timur, NTB",
    sourceUrl: "https://www.bpjs-kesehatan.go.id",
  },
  {
    categorySlug: "kesehatan",
    name: "RSUD dr. R. Soedjono Selong",
    description:
      "Rumah sakit rujukan tingkat lanjutan di Kabupaten Lombok Timur yang melayani pasien rujukan Puskesmas/FKTP serta layanan IGD gawat darurat.",
    website: "https://portal.lomboktimurkab.go.id",
    address: null,
    sourceUrl: "https://portal.lomboktimurkab.go.id",
  },
  {
    categorySlug: "pendidikan",
    name: "Dinas Pendidikan dan Kebudayaan Kabupaten Lombok Timur",
    description:
      "Instansi pengelola pendidikan dasar dan menengah daerah, pelaksanaan SPMB sekolah negeri jenjang SD dan SMP, serta layanan kebudayaan Kabupaten Lombok Timur.",
    website: "https://dikbud.lomboktimurkab.go.id",
    address: null,
    sourceUrl: "https://dikbud.lomboktimurkab.go.id",
  },
];

const BASELINE_TOPICS = [
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    name: "KTP-el",
    slug: "ktp-el",
    description:
      "Perekaman KTP-el pemula, penggantian karena hilang atau rusak, serta pembaruan elemen data tanpa biaya.",
    sortOrder: 1,
  },
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    name: "Kartu Keluarga",
    slug: "kartu-keluarga",
    description:
      "Penerbitan KK baru, penambahan anggota keluarga karena kelahiran, serta penggantian KK hilang atau rusak.",
    sortOrder: 2,
  },
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    name: "Akta Kelahiran",
    slug: "akta-kelahiran",
    description:
      "Pencatatan kelahiran dengan surat keterangan lahir atau SPTJM kebenaran data dengan dua orang saksi.",
    sortOrder: 3,
  },
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    name: "Akta Kematian",
    slug: "akta-kematian",
    description:
      "Pelaporan dan penerbitan akta kematian menggunakan surat keterangan medis atau kepala desa/lurah.",
    sortOrder: 4,
  },
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    name: "Kartu Identitas Anak",
    slug: "kartu-identitas-anak",
    description:
      "Penerbitan KIA untuk anak usia 0 sampai di bawah 17 tahun sesuai kelompok usia.",
    sortOrder: 5,
  },
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    name: "Identitas Kependudukan Digital",
    slug: "identitas-kependudukan-digital",
    description:
      "Aktivasi KTP-el dan KK digital melalui aplikasi resmi IKD dengan verifikasi petugas Dukcapil.",
    sortOrder: 6,
  },
  {
    categorySlug: "kesehatan",
    institutionName: "BPJS Kesehatan Cabang Selong",
    name: "BPJS Kesehatan / JKN",
    slug: "bpjs-kesehatan-jkn",
    description:
      "Pendaftaran peserta mandiri dan pengecekan status keaktifan melalui Mobile JKN, PANDAWA, dan Care Center 165.",
    sortOrder: 1,
  },
  {
    categorySlug: "kesehatan",
    institutionName: "Dinas Kesehatan Kabupaten Lombok Timur",
    name: "UHC Kabupaten Lombok Timur",
    slug: "uhc-lombok-timur",
    description:
      "Akses jaminan kesehatan daerah bagi masyarakat Lombok Timur cukup dengan membawa KTP-el atau NIK yang valid.",
    sortOrder: 2,
  },
  {
    categorySlug: "kesehatan",
    institutionName: "RSUD dr. R. Soedjono Selong",
    name: "Puskesmas & Rujukan RSUD",
    slug: "puskesmas-dan-rujukan-rsud",
    description:
      "Alur pemeriksaan awal di Puskesmas/FKTP, surat rujukan online ke RSUD dr. R. Soedjono Selong, dan akses IGD darurat.",
    sortOrder: 3,
  },
  {
    categorySlug: "kesehatan",
    institutionName: "Dinas Kesehatan Kabupaten Lombok Timur",
    name: "Pemeriksaan Kesehatan Gratis",
    slug: "pemeriksaan-kesehatan-gratis",
    description:
      "Program skrining kesehatan gratis Kemenkes berbasis siklus hidup via SatuSehat Mobile, WhatsApp resmi, atau Puskesmas.",
    sortOrder: 4,
  },
  {
    categorySlug: "pendidikan",
    institutionName: "Dinas Pendidikan dan Kebudayaan Kabupaten Lombok Timur",
    name: "SPMB & Jalur Penerimaan Murid",
    slug: "spmb-jalur-penerimaan",
    description:
      "Empat jalur Sistem Penerimaan Murid Baru berdasarkan Permendikdasmen Nomor 3 Tahun 2025: Domisili, Afirmasi, Prestasi, dan Mutasi.",
    sortOrder: 1,
  },
  {
    categorySlug: "pendidikan",
    institutionName: "Dinas Pendidikan dan Kebudayaan Kabupaten Lombok Timur",
    name: "Persyaratan & Batas Usia Sekolah",
    slug: "persyaratan-usia-spmb",
    description:
      "Ketentuan batas usia masuk kelas 1 SD dan kelas 7 SMP serta pendaftaran sekolah negeri tanpa biaya.",
    sortOrder: 2,
  },
  {
    categorySlug: "pendidikan",
    institutionName: "Dinas Pendidikan dan Kebudayaan Kabupaten Lombok Timur",
    name: "Bantuan Pendidikan (PIP)",
    slug: "bantuan-pendidikan-pip",
    description:
      "Pengecekan status Program Indonesia Pintar (PIP) menggunakan NIK dan NISN serta keterkaitannya dengan Jalur Afirmasi.",
    sortOrder: 3,
  },
];

const BASELINE_QUESTIONS = [
  {
    categorySlug: "administrasi",
    question: "Bagaimana cara mengurus KTP-el di Lombok Timur?",
    sortOrder: 1,
  },
  {
    categorySlug: "administrasi",
    question: "Apa saja persyaratan membuat atau memperbarui Kartu Keluarga?",
    sortOrder: 2,
  },
  {
    categorySlug: "kesehatan",
    question: "Bagaimana cara mengetahui status kepesertaan BPJS Kesehatan?",
    sortOrder: 3,
  },
  {
    categorySlug: "kesehatan",
    question: "Bagaimana cara daftar Program Pemeriksaan Kesehatan Gratis di Puskesmas?",
    sortOrder: 4,
  },
  {
    categorySlug: "pendidikan",
    question: "Apa saja jalur pendaftaran murid baru sesuai aturan SPMB terbaru?",
    sortOrder: 5,
  },
  {
    categorySlug: "pendidikan",
    question: "Bagaimana cara mengecek status penerima bantuan pendidikan PIP?",
    sortOrder: 6,
  },
];

const BASELINE_DOCUMENTS = [
  {
    categorySlug: "administrasi",
    institutionName:
      "Dinas Kependudukan dan Pencatatan Sipil (Disdukcapil) Kabupaten Lombok Timur",
    title:
      "Panduan Resmi Persyaratan Layanan Administrasi Kependudukan (KTP-el, KK, Akta, KIA, IKD) & Layanan Online BAKSO",
    sourceUrl:
      "https://portal.lomboktimurkab.go.id/statis-59-dinas-kependudukan-dan-pencatatan-sipil-dukcapil.html",
    notes:
      "Sumber kompilasi ketentuan nasional Ditjen Dukcapil Kemendagri (dukcapil.kemendagri.go.id) dan kanal layanan online daerah BAKSO Disdukcapil Kabupaten Lombok Timur.",
    content: [
      "KETENTUAN UMUM LAYANAN ADMINISTRASI KEPENDUDUKAN (NASIONAL & LOMBOK TIMUR): Seluruh layanan penerbitan dokumen administrasi kependudukan di Dukcapil tidak dipungut biaya alias GRATIS. Di Kabupaten Lombok Timur, Disdukcapil menyediakan portal resmi disdukcapil.lomboktimurkab.go.id serta sistem layanan online daerah bernama BAKSO (Buat Administrasi Kependudukan Secara Online) untuk pengurusan KTP-el, Kartu Keluarga (KK), KIA, dan Akta Pencatatan Sipil.",
      "1. KTP-EL (KARTU TANDA PENDUDUK ELEKTRONIK): Untuk KTP-el baru (pemula), pemohon harus berusia 17 tahun, sudah kawin, atau pernah kawin, membawa fotokopi Kartu Keluarga (KK), mengisi formulir pendaftaran (F-1.02), serta datang langsung ke Kantor Disdukcapil Lombok Timur atau kecamatan/kanal layanan resmi untuk perekaman biometrik (foto, sidik jari, tanda tangan, dan iris mata). Untuk KTP-el hilang: siapkan Surat Keterangan Kehilangan dari Kepolisian dan fotokopi KK. Untuk KTP-el rusak: bawa fisik KTP-el yang rusak dan fotokopi KK. Untuk perubahan data KTP-el: bawa KTP-el lama, KK terbaru, dan dokumen pendukung perubahan seperti akta perkawinan, ijazah, atau putusan pengadilan.",
      "2. KARTU KELUARGA (KK): Untuk penerbitan KK baru (membentuk keluarga baru/pernikahan): siapkan surat pengantar RT/RW setempat sesuai ketentuan daerah, Buku Nikah atau Kutipan Akta Perkawinan, dan Surat Keterangan Pindah Datang apabila berasal dari luar daerah. Untuk penambahan anggota keluarga karena kelahiran: siapkan KK lama dan Surat Keterangan Kelahiran dari dokter, bidan, atau rumah sakit. Untuk KK hilang atau rusak: bawa surat keterangan kehilangan dari kepolisian (jika hilang) atau fisik KK yang rusak serta KTP-el kepala keluarga/anggota keluarga.",
      "3. AKTA KELAHIRAN & AKTA KEMATIAN: Syarat umum Akta Kelahiran WNI meliputi Surat Keterangan Kelahiran dari dokter/bidan/rumah sakit/fasilitas kesehatan, Buku Nikah atau Kutipan Akta Perkawinan orang tua, KK tempat anak akan didaftarkan, dan KTP-el orang tua. Jika tidak memiliki surat keterangan lahir atau buku nikah, pemohon dapat menggunakan SPTJM (Surat Pernyataan Tanggung Jawab Mutlak) kebenaran data dengan 2 orang saksi. Syarat Akta Kematian meliputi Surat Keterangan Kematian dari dokter/rumah sakit/puskesmas (atau Kepala Desa/Lurah bila meninggal di luar fasilitas medis), KK dan KTP-el almarhum/almarhumah jika ada, serta KTP-el pelapor atau ahli waris.",
      "4. KARTU IDENTITAS ANAK (KIA) & IDENTITAS KEPENDUDUKAN DIGITAL (IKD): Untuk KIA anak usia 0 sampai 5 tahun kurang 1 hari, syaratnya adalah Kutipan Akta Kelahiran anak, KK, dan KTP-el kedua orang tua. Untuk KIA anak usia 5 tahun sampai 17 tahun kurang 1 hari, tambahkan 2 lembar pas foto anak ukuran 4x6. Untuk aktivasi IKD (Identitas Kependudukan Digital), warga mengunduh aplikasi resmi IKD di Google Play Store atau Apple App Store, menyiapkan NIK, email aktif, dan nomor HP/WhatsApp aktif, lalu melakukan pemindaian wajah dan verifikasi petugas Dukcapil di kantor Disdukcapil, kecamatan, atau layanan jemput bola.",
    ].join("\n\n"),
  },
  {
    categorySlug: "kesehatan",
    institutionName: "BPJS Kesehatan Cabang Selong",
    title:
      "Panduan Resmi Layanan BPJS Kesehatan / JKN, Program UHC Lombok Timur, Alur Puskesmas-RSUD, dan Cek Kesehatan Gratis",
    sourceUrl: "https://www.bpjs-kesehatan.go.id",
    notes:
      "Menggabungkan kanal resmi BPJS Kesehatan (bpjs-kesehatan.go.id), kebijakan UHC Dinas Kesehatan Lombok Timur (dikes.lomboktimurkab.go.id), dan Program Pemeriksaan Kesehatan Gratis Kemenkes RI (kemkes.go.id).",
    content: [
      "1. CARA CEK STATUS KEPESERTAAN BPJS KESEHATAN / JKN: Pengecekan keaktifan peserta JKN dapat dilakukan secara resmi melalui tiga kanal: (a) Aplikasi Mobile JKN (unduh di Play Store atau App Store, masuk dengan NIK KTP atau Nomor Kartu BPJS, lalu buka menu Info Peserta atau Cek Kepesertaan); (b) Layanan WhatsApp resmi PANDAWA di nomor 0811-8165-165 dengan mengirim pesan sapaan dan mengikuti menu cek status memakai NIK; (c) BPJS Kesehatan Care Center di nomor telepon 165. Demi keamanan, warga tidak boleh membagikan kata sandi atau PIN Mobile JKN kepada pihak mana pun.",
      "2. PENDAFTARAN BPJS KESEHATAN MANDIRI (PBPU): Syarat yang disiapkan meliputi KTP atau NIK, Kartu Keluarga (KK), nomor HP aktif yang terhubung WhatsApp, alamat email aktif, serta nomor rekening bank (BRI, BNI, Mandiri, BTN, BCA, atau BSI) atau metode autodebet. Pendaftaran dilakukan lewat aplikasi Mobile JKN (menu Daftar -> Pendaftaran Peserta Baru -> pilih Puskesmas/FKTP terdekat dan kelas perawatan -> verifikasi OTP -> bayar iuran pertama lewat Virtual Account), lewat layanan WhatsApp PANDAWA 0811-8165-165 pada hari kerja Senin-Jumat, atau langsung di Kantor BPJS Kesehatan Cabang Selong di Jl. Prof. M. Yamin No. 41, Selong, Kabupaten Lombok Timur.",
      "3. PROGRAM UHC KABUPATEN LOMBOK TIMUR & ALUR BEROBAT PUSKESMAS / RSUD DR. R. SOEDJONO SELONG: Kabupaten Lombok Timur telah menerapkan program Universal Health Coverage (UHC). Masyarakat peserta JKN (termasuk segmen PBI/UHC daerah) cukup membawa dan menunjukkan KTP-el (NIK) saat berobat ke Puskesmas/FKTP terdekat di kecamatan masing-masing. Untuk pemeriksaan non-darurat, peserta mendatangi Puskesmas/FKTP terdaftar terlebih dahulu; bila perlu penanganan spesialis lanjutan, dokter Puskesmas menerbitkan Surat Rujukan Online ke RSUD dr. R. Soedjono Selong. Untuk kondisi gawat darurat medis, pasien dapat langsung menuju Instalasi Gawat Darurat (IGD) RSUD dr. R. Soedjono Selong tanpa surat rujukan.",
      "4. PROGRAM PEMERIKSAAN KESEHATAN GRATIS (PKG / CKG) KEMENKES: Program ini terbuka bagi seluruh WNI (bayi baru lahir, balita, anak sekolah/remaja, dewasa, hingga lansia) sesuai siklus hidup. Syaratnya adalah membawa KTP (dewasa) atau KK (anak/balita) dan memiliki akun SatuSehat Mobile. Pendaftaran dilakukan lewat aplikasi SatuSehat Mobile (menu Cek Kesehatan Gratis -> pilih lokasi Puskesmas dan jadwal -> isi skrining mandiri -> simpan tiket), lewat WhatsApp resmi Kemenkes 0811-1050-0567, atau datang langsung ke Puskesmas terdekat membawa KTP/KK untuk dibantu petugas.",
    ].join("\n\n"),
  },
  {
    categorySlug: "pendidikan",
    institutionName: "Dinas Pendidikan dan Kebudayaan Kabupaten Lombok Timur",
    title:
      "Panduan Resmi SPMB (Permendikdasmen Nomor 3 Tahun 2025), Jalur Penerimaan, Batas Usia, dan Program Indonesia Pintar (PIP)",
    sourceUrl: "https://dikbud.lomboktimurkab.go.id",
    notes:
      "Membedakan regulasi nasional Permendikdasmen No. 3 Tahun 2025 (kemendikdasmen.go.id / peraturan.bpk.go.id) serta portal PIP (pip.kemendikdasmen.go.id) dengan pelaksanaan daerah Dinas Dikbud Kabupaten Lombok Timur.",
    content: [
      "1. REGULASI NASIONAL SPMB (PERMENDIKDASMEN NOMOR 3 TAHUN 2025): Sistem Penerimaan Murid Baru (SPMB) adalah regulasi nasional resmi Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen) yang menggantikan istilah PPDB (Permendikbudristek No. 1 Tahun 2021). SPMB dilaksanakan dengan prinsip objektif, transparan, akuntabel, berkeadilan, dan tanpa diskriminasi melalui 4 jalur penerimaan: (1) Jalur Domisili (pengganti zonasi berbasis kedekatan tempat tinggal murid dengan sekolah); (2) Jalur Afirmasi (untuk calon murid dari keluarga ekonomi tidak mampu dan penyandang disabilitas); (3) Jalur Prestasi (akademik maupun non-akademik pada jenjang terkait); dan (4) Jalur Mutasi (perpindahan domisili karena tugas orang tua/wali serta kuota anak guru di sekolah tempat orang tua mengajar).",
      "2. PERSYARATAN BATAS USIA PENDAFTARAN (KETENTUAN NASIONAL): Untuk jenjang Sekolah Dasar (SD) kelas 1, usia prioritas adalah 7 tahun pada tanggal 1 Juli tahun berjalan, dan usia paling rendah adalah 6 tahun pada tanggal 1 Juli tahun berjalan. Pengecualian usia paling rendah 5 tahun 6 bulan pada 1 Juli diberikan hanya bagi calon murid dengan kecerdasan/bakat istimewa serta kesiapan psikis yang dibuktikan dengan rekomendasi tertulis psikolog profesional (atau dewan guru sekolah bila psikolog tidak tersedia). Untuk jenjang Sekolah Menengah Pertama (SMP) kelas 7, calon murid wajib telah menyelesaikan SD atau sederajat dan berusia paling tinggi 15 tahun pada tanggal 1 Juli tahun berjalan.",
      "3. IMPLEMENTASI DAERAH KABUPATEN LOMBOK TIMUR: Pendaftaran SPMB pada sekolah negeri jenjang SD dan SMP di bawah naungan Dinas Pendidikan dan Kebudayaan Kabupaten Lombok Timur tidak dipungut biaya (gratis). Jadwal pendaftaran harian, kuota spesifik per satuan pendidikan, serta tautan portal teknis tahun ajaran berjalan mengikuti Petunjuk Teknis (Juknis) dan pengumuman resmi Dinas Dikbud Lombok Timur di dikbud.lomboktimurkab.go.id dan sekolah tujuan.",
      "4. BANTUAN PENDIDIKAN — PROGRAM INDONESIA PINTAR (PIP): Warga dapat mengecek status penerima bantuan PIP secara mandiri melalui situs resmi pip.kemendikdasmen.go.id dengan memasukkan NIK dan NISN. Kepemilikan kartu atau data valid penerima PIP maupun program bansos pendidikan pemerintah (seperti KIP/PKH/DTSEN) juga digunakan sebagai dokumen pendukung resmi saat mendaftar Jalur Afirmasi pada SPMB.",
    ].join("\n\n"),
  },
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    throw new Error("ADMIN_EMAIL must be set in .env");
  }

  const adminUser = await prisma.user.findUnique({
    where: { email: adminEmail },
  });
  if (!adminUser) {
    throw new Error(
      `Admin user ${adminEmail} not found. Run bun run db:seed first.`,
    );
  }

  const categories = await prisma.category.findMany();
  const categoryMap = new Map(categories.map((c) => [c.slug, c]));

  const institutionMap = new Map<string, string>();
  for (const inst of BASELINE_INSTITUTIONS) {
    const category = categoryMap.get(inst.categorySlug);
    if (!category) {
      throw new Error(`Missing category ${inst.categorySlug}`);
    }

    const existing = await prisma.institution.findFirst({
      where: { name: inst.name },
    });

    if (existing) {
      const updated = await prisma.institution.update({
        where: { id: existing.id },
        data: {
          categoryId: category.id,
          description: inst.description,
          website: inst.website,
          address: inst.address,
          sourceUrl: inst.sourceUrl,
          lastCheckedAt: CHECKED_DATE,
          status: "ACTIVE",
        },
      });
      institutionMap.set(inst.name, updated.id);
    } else {
      const created = await prisma.institution.create({
        data: {
          categoryId: category.id,
          name: inst.name,
          description: inst.description,
          website: inst.website,
          address: inst.address,
          sourceUrl: inst.sourceUrl,
          lastCheckedAt: CHECKED_DATE,
          status: "ACTIVE",
        },
      });
      institutionMap.set(inst.name, created.id);
    }
  }
  console.log("[seed-knowledge] Synced baseline institutions:", institutionMap.size);

  for (const topic of BASELINE_TOPICS) {
    const category = categoryMap.get(topic.categorySlug);
    if (!category) continue;
    const institutionId = institutionMap.get(topic.institutionName) ?? null;

    await prisma.serviceTopic.upsert({
      where: { slug: topic.slug },
      update: {
        categoryId: category.id,
        institutionId,
        name: topic.name,
        description: topic.description,
        sortOrder: topic.sortOrder,
        isActive: true,
      },
      create: {
        categoryId: category.id,
        institutionId,
        name: topic.name,
        slug: topic.slug,
        description: topic.description,
        sortOrder: topic.sortOrder,
        isActive: true,
      },
    });
  }
  console.log("[seed-knowledge] Synced service topics:", BASELINE_TOPICS.length);

  for (const q of BASELINE_QUESTIONS) {
    const category = categoryMap.get(q.categorySlug);
    const existing = await prisma.suggestedQuestion.findFirst({
      where: { question: q.question },
    });
    if (!existing) {
      await prisma.suggestedQuestion.create({
        data: {
          categoryId: category?.id ?? null,
          question: q.question,
          sortOrder: q.sortOrder,
          isActive: true,
        },
      });
    }
  }
  console.log("[seed-knowledge] Synced suggested questions:", BASELINE_QUESTIONS.length);

  for (const docItem of BASELINE_DOCUMENTS) {
    const category = categoryMap.get(docItem.categorySlug);
    if (!category) continue;
    const institutionId = institutionMap.get(docItem.institutionName) ?? null;

    const existingDoc = await prisma.document.findFirst({
      where: { title: docItem.title },
      include: { _count: { select: { chunks: true } } },
    });

    if (
      existingDoc &&
      existingDoc.processingStatus === "COMPLETED" &&
      existingDoc.verificationStatus === "ACTIVE" &&
      existingDoc._count.chunks > 0
    ) {
      console.log("[seed-knowledge] Skipping already indexed document:", docItem.title);
      continue;
    }

    const docRecord = existingDoc
      ? await prisma.document.update({
          where: { id: existingDoc.id },
          data: {
            categoryId: category.id,
            institutionId,
            sourceType: "URL",
            sourceUrl: docItem.sourceUrl,
            checkedAt: CHECKED_DATE,
            extractedText: docItem.content,
            notes: docItem.notes,
            verificationStatus: "ACTIVE",
            processingStatus: "PROCESSING",
            processingError: null,
          },
        })
      : await prisma.document.create({
          data: {
            categoryId: category.id,
            institutionId,
            createdById: adminUser.id,
            title: docItem.title,
            sourceType: "URL",
            sourceUrl: docItem.sourceUrl,
            checkedAt: CHECKED_DATE,
            extractedText: docItem.content,
            notes: docItem.notes,
            verificationStatus: "ACTIVE",
            processingStatus: "PROCESSING",
          },
        });

    const chunks = chunkExtractedPages([
      { pageNumber: null, text: docItem.content },
    ]);

    const embeddings: number[][] = [];
    for (const chunk of chunks) {
      const vec = await generateQueryEmbedding(chunk.content);
      embeddings.push(vec);
    }

    await prisma.$transaction(async (tx) => {
      await tx.documentChunk.deleteMany({ where: { documentId: docRecord.id } });

      for (let i = 0; i < chunks.length; i += 1) {
        const chunk = chunks[i]!;
        const vectorLiteral = `[${embeddings[i]!.join(",")}]`;
        const createdChunk = await tx.documentChunk.create({
          data: {
            documentId: docRecord.id,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            pageNumber: chunk.pageNumber,
            metadata: {
              title: docRecord.title,
              categorySlug: category.slug,
              institutionName: docItem.institutionName,
              publicationDate: null,
              checkedAt: CHECKED_DATE.toISOString(),
              sourceUrl: docItem.sourceUrl,
            },
          },
        });

        await tx.$executeRaw`
          UPDATE "DocumentChunk"
          SET "embedding" = ${vectorLiteral}::vector
          WHERE "id" = ${createdChunk.id}
        `;
      }

      await tx.document.update({
        where: { id: docRecord.id },
        data: {
          processingStatus: "COMPLETED",
          processingError: null,
        },
      });
    });

    console.log("[seed-knowledge] Indexed document:", {
      title: docItem.title,
      chunks: chunks.length,
    });
  }
}

main()
  .catch((e) => {
    console.error("[seed-knowledge] Failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
