import express from "express";
import { Feedback } from "../models/Feedback.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// POST /api/feedback - submit feedback (any authenticated role)
router.post("/", authRequired, requireRole("admin", "pr", "member"), async (req, res) => {
  try {
    const { meetingId, rating, comments } = req.body;
    if (!meetingId || !rating) {
      return res.status(400).json({ message: "meetingId and rating are required" });
    }

    const feedback = await Feedback.create({
      meeting_id: meetingId,
      submitted_by: req.user.id,
      role: req.user.role,
      rating,
      comments: comments || "",
    });

    res.status(201).json(feedback);
  } catch (err) {
    console.error("Create feedback error", err);
    res.status(500).json({ message: "Failed to submit feedback" });
  }
});

// GET /api/feedback/meeting/:id - all feedback for a meeting (admin/pr)
router.get("/meeting/:id", authRequired, requireRole("admin", "pr"), async (req, res) => {
  const feedback = await Feedback.find({ meeting_id: req.params.id })
    .sort({ createdAt: -1 })
    .lean();
  res.json(feedback);
});

export default router;

