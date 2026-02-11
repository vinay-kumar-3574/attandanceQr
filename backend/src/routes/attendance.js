import express from "express";
import { Meeting } from "../models/Meeting.js";
import { Attendance } from "../models/Attendance.js";
import { User } from "../models/User.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// POST /api/attendance/mark-from-token
// Used by MEMBER scanning the meeting QR (decoded data contains ?token=...)
router.post("/mark-from-token", authRequired, requireRole("member"), async (req, res) => {
  try {
    const { token, latitude, longitude } = req.body;
    if (!token) {
      return res.status(400).json({ message: "QR token is required" });
    }

    const meeting = await Meeting.findOne({ qr_token: token });
    if (!meeting) {
      return res.status(400).json({ message: "Invalid or expired QR code" });
    }

    const now = new Date();
    if (!meeting.is_active || meeting.end_time < now || meeting.qr_expires_at < now) {
      return res.status(400).json({ message: "Meeting is not active or QR expired" });
    }

    const existing = await Attendance.findOne({
      meeting_id: meeting._id,
      user_id: req.user.id,
    });
    if (existing) {
      return res.status(400).json({ message: "Attendance already marked for this meeting" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const attendance = await Attendance.create({
      meeting_id: meeting._id,
      user_id: user._id,
      user_name: user.full_name,
      user_email: user.email,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      source: "qr",
    });

    res.status(201).json({
      message: "Attendance marked",
      attendance,
      meeting: {
        id: meeting._id.toString(),
        title: meeting.title,
        location_name: meeting.location_name,
      },
    });
  } catch (err) {
    console.error("mark-from-token error", err);
    res.status(500).json({ message: "Failed to mark attendance" });
  }
});

// POST /api/attendance/mark-manual
// Used by PR scanning each student's QR (scanner flow)
router.post("/mark-manual", authRequired, requireRole("pr"), async (req, res) => {
  try {
    const { meetingId, userEmail, latitude, longitude } = req.body;
    if (!meetingId || !userEmail) {
      return res.status(400).json({ message: "meetingId and userEmail are required" });
    }

    const meeting = await Meeting.findById(meetingId);
    if (!meeting) {
      return res.status(400).json({ message: "Meeting not found" });
    }

    const user = await User.findOne({ email: userEmail.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Student not found" });
    }

    const existing = await Attendance.findOne({
      meeting_id: meeting._id,
      user_id: user._id,
    });
    if (existing) {
      return res.status(400).json({ message: "Attendance already marked for this student" });
    }

    const attendance = await Attendance.create({
      meeting_id: meeting._id,
      user_id: user._id,
      user_name: user.full_name,
      user_email: user.email,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      source: "scanner",
    });

    res.status(201).json({
      message: "Student attendance marked",
      attendance,
      student: {
        id: user._id.toString(),
        full_name: user.full_name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("mark-manual error", err);
    res.status(500).json({ message: "Failed to mark attendance" });
  }
});

export default router;

