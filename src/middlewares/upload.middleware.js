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

export default upload;