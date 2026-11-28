
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../config/database.js";

const SALT_ROUNDS = 12;

function createAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
}

export async function registerUser(data) {
  const email = data.email.toLowerCase().trim();

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const error = new Error("Email sudah terdaftar");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(
    data.password,
    SALT_ROUNDS
  );

  const user = await prisma.user.create({
    data: {
      name: data.name.trim(),
      email,
      password: hashedPassword,
      phone: data.phone || null,
      address: data.address || null,
      role: "USER",
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      role: true,
      createdAt: true,
    },
  });

  const accessToken = createAccessToken(user);

  return {
    user,
    accessToken,
  };
}

export async function loginUser(data) {
  const email = data.email.toLowerCase().trim();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  // Gunakan pesan yang sama agar tidak membocorkan
  // apakah email tertentu terdaftar atau tidak.
  if (!user) {
    const error = new Error("Email atau password salah");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("Akun sedang dinonaktifkan");
    error.statusCode = 403;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    const error = new Error("Email atau password salah");
    error.statusCode = 401;
    throw error;
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
  };

  const accessToken = createAccessToken(safeUser);

  return {
    user: safeUser,
    accessToken,
  };
}
