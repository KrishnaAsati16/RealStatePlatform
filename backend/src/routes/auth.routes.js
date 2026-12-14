import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendResetEmail } from "../utils/email.js";
import { authLimiter, signupLimiter } from "../middleware/authLimiter.js";

const router = Router();
const makeToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

router.post("/register", signupLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: "Name, email and password (8+ characters) are required" });
    }
    if (await User.exists({ email: email.toLowerCase() })) {
      return res.status(409).json({ message: "Email already registered" });
    }
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
});

router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase().trim() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.json({ token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
});

router.post("/forgot-password", signupLimiter, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").toLowerCase().trim() });
    let devResetUrl = null;
    if (user) {
      const raw = crypto.randomBytes(32).toString("hex");
      user.resetTokenHash = crypto.createHash("sha256").update(raw).digest("hex");
      user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      const base = process.env.CLIENT_URL || "http://localhost:5173";
      devResetUrl = `${base}/reset-password/${raw}`;
      await sendResetEmail(user.email, devResetUrl);
    }
    res.json({
      message: "If the account exists, a reset link has been sent.",
      devResetUrl: process.env.NODE_ENV !== "production" && !process.env.SMTP_HOST && !process.env.BREVO_API_KEY ? devResetUrl : undefined
    });
  } catch (e) { next(e); }
});

router.post("/reset-password/:token", authLimiter, async (req, res, next) => {
  try {
    const hash = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } });
    if (!user || !req.body.password || req.body.password.length < 8) {
      return res.status(400).json({ message: "Invalid or expired link, or password is too short (min 8 chars)" });
    }
    user.passwordHash = await bcrypt.hash(req.body.password, 12);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    res.json({ message: "Password updated successfully. You can now log in." });
  } catch (e) { next(e); }
});

export default router;
