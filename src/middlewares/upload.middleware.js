import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

// Lokasi penyimpanan foto
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/reports");
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename = `${randomUUID()}${extension}`;

    cb(null, filename);
  },
});

// Jenis file yang diperbolehkan
const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error("Format foto harus JPG, PNG, atau WEBP")
    );
  }

  cb(null, true);
};

// Konfigurasi Multer
const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});
export function handleUploadError(error, req, res, next) {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "Ukuran foto maksimal 5 MB",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Terjadi kesalahan saat mengunggah foto",
    });
  }

  if (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next();
}

export default upload;