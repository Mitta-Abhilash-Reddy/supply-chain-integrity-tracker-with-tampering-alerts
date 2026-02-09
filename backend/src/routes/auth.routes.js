import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { User } from "../models/User.js";

export const authRouter = express.Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["MANUFACTURER", "DISTRIBUTOR", "RETAILER"]),
  walletAddress: z.string().min(4)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function must(value, name) {
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

function signToken(user) {
  const secret = must(process.env.JWT_SECRET, "JWT_SECRET");
  return jwt.sign(
    { role: user.role, walletAddress: user.walletAddress },
    secret,
    { subject: String(user._id), expiresIn: "7d" }
  );
}

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password, role, walletAddress } = parsed.data;

  const existing = await User.findOne({ email }).lean();
  if (existing) return res.status(409).json({ error: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, role, walletAddress });

  const token = signToken(user);
  return res.status(201).json({
    token,
    user: { id: user._id, email: user.email, role: user.role, walletAddress: user.walletAddress }
  });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = signToken(user);
  return res.json({
    token,
    user: { id: user._id, email: user.email, role: user.role, walletAddress: user.walletAddress }
  });
});

