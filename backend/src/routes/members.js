import express from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// GET /api/members - list all users (admin / pr)
router.get("/", authRequired, requireRole("admin", "pr"), async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.json(
    users.map((u) => ({
      id: u._id.toString(),
      full_name: u.full_name,
      email: u.email,
      role: u.role,
    })),
  );
});

// POST /api/members - create user (admin)
router.post("/", authRequired, requireRole("admin"), async (req, res) => {
  try {
    const { full_name, email, role, password } = req.body;
    if (!full_name || !email || !role) {
      return res.status(400).json({ message: "Name, email and role are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    const rawPassword = password || "password123";
    const password_hash = await bcrypt.hash(rawPassword, 10);

    const user = await User.create({
      full_name,
      email: normalizedEmail,
      role,
      password_hash,
    });

    res.status(201).json({
      id: user._id.toString(),
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      // NOTE: in production do not return plain passwords
      temporaryPassword: password ? undefined : rawPassword,
    });
  } catch (err) {
    console.error("Create member error", err);
    res.status(500).json({ message: "Failed to create member" });
  }
});

// PUT /api/members/:id - update name/email/role (admin)
router.put("/:id", authRequired, requireRole("admin"), async (req, res) => {
  try {
    const { full_name, email, role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (full_name) user.full_name = full_name;
    if (email) user.email = email.trim().toLowerCase();
    if (role) user.role = role;

    await user.save();
    res.json({
      id: user._id.toString(),
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error("Update member error", err);
    res.status(500).json({ message: "Failed to update member" });
  }
});

// DELETE /api/members/:id (admin)
router.delete("/:id", authRequired, requireRole("admin"), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  await user.deleteOne();
  res.json({ message: "Member deleted" });
});

export default router;

