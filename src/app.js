import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import prisma from "./config/database.js";
import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import reportRoutes from "./modules/reports/report.routes.js";
import path from "path";
const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

// Authentication routes


// Parse JSON request
app.use(express.json({ limit: "1mb" }));

// Parse form data
app.use(express.urlencoded({ extended: true }));

// HTTP request logger
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api/v1", apiLimiter);

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "LaporWarga API is running!",
    data: {
      status: "OK",
      environment: process.env.NODE_ENV,
    },
  });
});
// Menyediakan akses publik ke file foto laporan
app.use(
  "/uploads",
  express.static(path.resolve("uploads"))
);
// Database connection check
app.get("/api/v1/database-check", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Database MySQL berhasil terhubung!",
    });
  } catch (error) {
    next(error);
  }
});

app.use("/api/v1/auth", authRoutes);

// User routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/reports", reportRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Terjadi kesalahan pada server",
  });
});



export default app;