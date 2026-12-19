import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { auth } from "../lib/auth";

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const INITIAL_CATEGORIES = [
  {
    name: "Administrasi Kependudukan",
    slug: "administrasi",
    description:
      "Informasi layanan KTP-el, Kartu Keluarga, Akta Kelahiran, Akta Kematian, Kartu Identitas Anak, dan Identitas Kependudukan Digital.",
    icon: "id-card",
    sortOrder: 1,
    isActive: true,
  },
  {
    name: "Kesehatan",
    slug: "kesehatan",
    description:
      "Informasi layanan BPJS Kesehatan / JKN, UHC, Puskesmas, fasilitas kesehatan, serta layanan kesehatan daerah di Lombok Timur.",
    icon: "heart-pulse",
    sortOrder: 2,
    isActive: true,
  },
  {
    name: "Pendidikan",
    slug: "pendidikan",
    description:
      "Informasi SPMB, jalur penerimaan murid baru, persyaratan pendaftaran, informasi sekolah, dan bantuan pendidikan daerah.",
    icon: "graduation-cap",
    sortOrder: 3,
    isActive: true,
  },
];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== "admin") {
      await prisma.user.update({
        where: { id: existing.id },
        data: { role: "admin" },
      });
      console.log("[seed] Updated existing user role to admin:", email);
    } else {
      console.log("[seed] Admin user already exists, skipping user creation.");
    }
  } else {
    const created = await auth.api.createUser({
      body: {
        email,
        password,
        name: "Admin LAYANI",
        role: "admin",
      },
    });
    console.log("[seed] Admin user created:", created.user.email);
  }

  for (const cat of INITIAL_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      },
      create: cat,
    });
  }

  console.log("[seed] Initial 3 categories verified/seeded.");
}

main()
  .catch((e) => {
    console.error("[seed] Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
