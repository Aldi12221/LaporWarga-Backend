
import jwt from "jsonwebtoken";
import prisma from "../config/database.js";

export async function authenticate(req, res, next) {
  try {
    // 1. Ambil token dari header Authorization
    const authorization = req.headers.authorization;

    // 2. Periksa apakah token tersedia
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token autentikasi tidak ditemukan",
      });
    }

    // 3. Pisahkan Bearer dan token JWT
    const token = authorization.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid",
      });
    }

    // 4. Verifikasi token JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 5. Cari pengguna berdasarkan ID dari token
    const user = await prisma.user.findUnique({
      where: {
        id: Number(decoded.sub),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    // 6. Periksa apakah akun tersedia dan aktif
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Akun tidak ditemukan atau dinonaktifkan",
      });
    }

    // 7. Simpan data pengguna ke request
    req.user = user;

    // 8. Lanjutkan ke controller atau middleware berikutnya
    next();

  } catch (error) {

    // Tangani token tidak valid atau kedaluwarsa
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid atau sudah kedaluwarsa",
      });
    }

    // Teruskan error lainnya ke global error handler
    next(error);
  }
}
