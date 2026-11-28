import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET belum diatur di file .env");
}

app.listen(PORT, () => {
  console.log(`
====================================
       LAPORWARGA BACKEND
====================================

Server running : http://localhost:${PORT}
Environment    : ${process.env.NODE_ENV}

API Health     : http://localhost:${PORT}/api/v1/health

====================================
  `);
});