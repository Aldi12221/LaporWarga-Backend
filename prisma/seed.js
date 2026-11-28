
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Infrastruktur Jalan",
    slug: "infrastruktur-jalan",
    description: "Kerusakan jalan dan infrastruktur jalan.",
  },
  {
    name: "Penerangan Jalan",
    slug: "penerangan-jalan",
    description: "Lampu jalan mati atau rusak.",
  },
  {
    name: "Kebersihan/Persampahan",
    slug: "kebersihan-persampahan",
    description: "Masalah sampah dan kebersihan lingkungan.",
  },
  {
    name: "Saluran Air/Drainase",
    slug: "saluran-air-drainase",
    description: "Masalah saluran air dan drainase.",
  },
  {
    name: "Pohon/Lingkungan",
    slug: "pohon-lingkungan",
    description: "Masalah pohon dan lingkungan.",
  },
  {
    name: "Fasilitas Umum",
    slug: "fasilitas-umum",
    description: "Kerusakan fasilitas umum.",
  },
  {
    name: "Kebocoran Saluran Air",
    slug: "kebocoran-saluran-air",
    description: "Kebocoran saluran air.",
  },
  {
    name: "Lainnya",
    slug: "lainnya",
    description: "Permasalahan lain di lingkungan masyarakat.",
  },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        description: category.description,
      },
      create: category,
    });
  }

  console.log("Kategori LaporWarga berhasil dimasukkan!");
}

main()
  .catch((error) => {
    console.error("Gagal memasukkan kategori:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
