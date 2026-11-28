import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";

import {
  createReportHandler,
  getMyReportsHandler,
  getReportDetailHandler,
  updateReportHandler,
  deleteReportHandler,
   uploadReportPhotoHandler,
   
} from "./report.controller.js";
import upload, {
  handleUploadError,
} from "../../middlewares/upload.middleware.js";

const router = Router();

// Semua endpoint laporan wajib login
router.use(authenticate);

// Membuat laporan
router.post("/", createReportHandler);
// Mengunggah atau mengganti foto laporan
router.post(
  "/:id/photo",
  upload.single("photo"),
  handleUploadError,
  uploadReportPhotoHandler
);
// Mengambil daftar laporan milik sendiri
router.get("/my-reports", getMyReportsHandler);

// Mengambil detail laporan
router.get("/:id", getReportDetailHandler);

// Mengubah laporan
router.put("/:id", updateReportHandler);

// Menghapus laporan
router.delete("/:id", deleteReportHandler);

export default router;