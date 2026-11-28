import { z } from "zod";
import { uploadReportPhoto } from "./report.service.js";

import {
  createReport,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport,
} from "./report.service.js";

// Validasi koordinat
const latitudeSchema = z.number().min(-90).max(90);
const longitudeSchema = z.number().min(-180).max(180);

// Validasi pembuatan laporan
const createReportSchema = z.object({
  title: z.string().trim().min(5).max(150),

  description: z.string().trim().min(10).max(5000),

  categoryId: z.coerce.number().int().positive(),

  photoUrl: z.string().trim().max(500).optional(),

  latitude: latitudeSchema.optional().nullable(),

  longitude: longitudeSchema.optional().nullable(),

  address: z.string().trim().max(500).optional().nullable(),
});

// Validasi perubahan laporan
const updateReportSchema = z.object({
  title: z.string().trim().min(5).max(150).optional(),

  description: z.string().trim().min(10).max(5000).optional(),

  categoryId: z.coerce.number().int().positive().optional(),

  photoUrl: z.string().trim().max(500).optional().nullable(),

  latitude: latitudeSchema.optional().nullable(),

  longitude: longitudeSchema.optional().nullable(),

  address: z.string().trim().max(500).optional().nullable(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "Minimal satu data harus diubah",
});

// Membuat laporan
export async function createReportHandler(req, res, next) {
  try {
    const validation = createReportSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data laporan tidak valid",
        errors: validation.error.issues,
      });
    }

    const report = await createReport(
      req.user.id,
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Laporan berhasil dibuat",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Mengambil daftar laporan milik pengguna
export async function getMyReportsHandler(req, res, next) {
  try {
    const querySchema = z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().max(50).default(10),
      status: z.enum([
        "PENDING_VERIFICATION",
        "IN_PROGRESS",
        "COMPLETED",
        "REJECTED",
      ]).optional(),
      categoryId: z.coerce.number().int().positive().optional(),
    });

    const validation = querySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Parameter pencarian tidak valid",
        errors: validation.error.issues,
      });
    }

    const result = await getMyReports(
      req.user.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Daftar laporan berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// Mengambil detail laporan
export async function getReportDetailHandler(req, res, next) {
  try {
    const reportId = Number(req.params.id);

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID laporan tidak valid",
      });
    }

    const report = await getReportById(
      req.user.id,
      reportId
    );

    return res.status(200).json({
      success: true,
      message: "Detail laporan berhasil diambil",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Mengubah laporan
export async function updateReportHandler(req, res, next) {
  try {
    const reportId = Number(req.params.id);

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID laporan tidak valid",
      });
    }

    const validation = updateReportSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data perubahan tidak valid",
        errors: validation.error.issues,
      });
    }

    const report = await updateReport(
      req.user.id,
      reportId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Laporan berhasil diperbarui",
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

// Menghapus laporan
export async function deleteReportHandler(req, res, next) {
  try {
    const reportId = Number(req.params.id);

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID laporan tidak valid",
      });
    }

    await deleteReport(req.user.id, reportId);

    return res.status(200).json({
      success: true,
      message: "Laporan berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
}
// Upload foto laporan
export async function uploadReportPhotoHandler(req, res, next) {
  try {
    const reportId = Number(req.params.id);

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID laporan tidak valid",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Silakan pilih foto terlebih dahulu",
      });
    }

    const report = await uploadReportPhoto(
      req.user.id,
      reportId,
      req.file
    );

    return res.status(200).json({
      success: true,
      message: "Foto laporan berhasil diunggah",
      data: report,
    });
  } catch (error) {
    // Bersihkan file jika proses penyimpanan gagal
    if (req.file) {
      const fs = await import("fs/promises");
      await fs.unlink(req.file.path).catch(() => {});
    }

    next(error);
  }
}