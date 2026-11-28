import prisma from "../../config/database.js";
import fs from "fs/promises";
import path from "path";

// Membuat laporan baru
export async function createReport(userId, data) {
  // Pastikan kategori tersedia
  const category = await prisma.category.findUnique({
    where: {
      id: data.categoryId,
    },
  });

  if (!category) {
    const error = new Error("Kategori laporan tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  const report = await prisma.report.create({
    data: {
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      userId: userId,
      photoUrl: data.photoUrl || null,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      address: data.address || null,
      status: "PENDING_VERIFICATION",
    },
    include: {
      category: true,
    },
  });

  return report;
}

// Mengambil semua laporan milik pengguna
export async function getMyReports(userId, filters) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const skip = (page - 1) * limit;

  const where = {
    userId: userId,
  };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  const [reports, total] = await prisma.$transaction([
    prisma.report.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),

    prisma.report.count({ where }),
  ]);

  return {
    reports,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Mengambil detail laporan milik pengguna
export async function getReportById(userId, reportId) {
  const report = await prisma.report.findFirst({
    where: {
      id: reportId,
      userId: userId,
    },
    include: {
      category: true,
      updates: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!report) {
    const error = new Error("Laporan tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return report;
}

// Mengubah laporan
export async function updateReport(userId, reportId, data) {
  const existingReport = await prisma.report.findFirst({
    where: {
      id: reportId,
      userId: userId,
    },
  });

  if (!existingReport) {
    const error = new Error("Laporan tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  if (existingReport.status !== "PENDING_VERIFICATION") {
    const error = new Error(
      "Laporan tidak dapat diubah karena sudah diproses"
    );
    error.statusCode = 400;
    throw error;
  }

  if (data.categoryId !== undefined) {
    const category = await prisma.category.findUnique({
      where: {
        id: data.categoryId,
      },
    });

    if (!category) {
      const error = new Error("Kategori laporan tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }
  }

  const updatedReport = await prisma.report.update({
    where: {
      id: reportId,
    },
    data,
    include: {
      category: true,
    },
  });

  return updatedReport;
}
// Mengunggah foto laporan
export async function uploadReportPhoto(userId, reportId, file) {
  const existingReport = await prisma.report.findFirst({
    where: {
      id: reportId,
      userId: userId,
    },
  });

  if (!existingReport) {
    const error = new Error("Laporan tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  if (existingReport.status !== "PENDING_VERIFICATION") {
    const error = new Error(
      "Foto tidak dapat diubah karena laporan sudah diproses"
    );

    error.statusCode = 400;
    throw error;
  }

  const photoUrl = `/uploads/reports/${file.filename}`;

  try {
    const updatedReport = await prisma.report.update({
      where: {
        id: reportId,
      },

      data: {
        photoUrl: photoUrl,
      },

      include: {
        category: true,
      },
    });

    // Hapus foto lama setelah foto baru berhasil disimpan
    if (existingReport.photoUrl) {
      const oldFilename = path.basename(existingReport.photoUrl);
      const oldFilePath = path.join(
        process.cwd(),
        "uploads",
        "reports",
        oldFilename
      );

      await fs.unlink(oldFilePath).catch(() => {});
    }

    return updatedReport;
  } catch (error) {
    // Hapus file baru jika penyimpanan database gagal
    await fs.unlink(file.path).catch(() => {});
    throw error;
  }
}

// Menghapus laporan
export async function deleteReport(userId, reportId) {
  const existingReport = await prisma.report.findFirst({
    where: {
      id: reportId,
      userId: userId,
    },
  });

  if (!existingReport) {
    const error = new Error("Laporan tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  if (existingReport.status !== "PENDING_VERIFICATION") {
    const error = new Error(
      "Laporan tidak dapat dihapus karena sudah diproses"
    );
    error.statusCode = 400;
    throw error;
  }

  await prisma.report.delete({
    where: {
      id: reportId,
    },
  });

  return true;
}