import express from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { authRequired } from "../middleware/auth.js";
import { signAuthToken } from "../middleware/auth.js";

const router = express.Router();

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  try {
    const { email, password, role, full_name } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ message: "Email, password and role are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      email: normalizedEmail,
      full_name: full_name || normalizedEmail.split("@")[0] || "User",
      role,
      password_hash,
    });

    const token = signAuthToken(user);
    const publicUser = {
      id: user._id.toString(),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    };

    res.status(201).json({ user: publicUser, token });
  } catch (err) {
    console.error("Signup error", err);
    res.status(500).json({ message: "Failed to signup" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ message: "Email, password and role are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (user.role !== role) {
      return res.status(400).json({ message: "Selected role does not match your account" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = signAuthToken(user);
    const publicUser = {
      id: user._id.toString(),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    };

    res.json({ user: publicUser, token });
  } catch (err) {
    console.error("Login error", err);
    res.status(500).json({ message: "Failed to login" });
  }
});

// POST /api/auth/change-password
router.post("/change-password", authRequired, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters long" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isCurrentValid) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const password_hash = await bcrypt.hash(newPassword, 10);
    user.password_hash = password_hash;
    await user.save();

    return res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Change password error", err);
    res.status(500).json({ message: "Failed to change password" });
  }
});

export default router;

