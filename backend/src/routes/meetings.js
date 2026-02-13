import express from "express";
import crypto from "crypto";
import { Meeting } from "../models/Meeting.js";
import { Attendance } from "../models/Attendance.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

function generateToken() {
  return `tk_${crypto.randomBytes(12).toString("hex")}`;
}

function mapMeeting(meeting) {
  if (!meeting) return null;
  return {
    id: meeting._id.toString(),
    title: meeting.title,
    description: meeting.description,
    start_time: meeting.start_time,
    end_time: meeting.end_time,
    type: meeting.type,
    meet_link: meeting.meet_link,
    location_name: meeting.location_name,
    latitude: meeting.latitude,
    longitude: meeting.longitude,
    qr_token: meeting.qr_token,
    qr_expires_at: meeting.qr_expires_at,
    is_active: meeting.is_active,
    created_by: meeting.created_by?.toString?.() ?? meeting.created_by,
  };
}

// GET /api/meetings - list all meetings (admin / pr)
router.get("/", authRequired, requireRole("admin", "pr"), async (_req, res) => {
  const meetings = await Meeting.find().sort({ start_time: -1 }).lean();
  res.json(meetings.map(mapMeeting));
});

// GET /api/meetings/active - active upcoming/ongoing meetings (pr / member)
router.get("/active", authRequired, requireRole("admin", "pr", "member"), async (_req, res) => {
  const now = new Date();
  const meetings = await Meeting.find({
    is_active: true,
    end_time: { $gt: now },
  })
    .sort({ start_time: 1 })
    .lean();
  res.json(meetings.map(mapMeeting));
});

// GET /api/meetings/:id
router.get("/:id", authRequired, requireRole("admin", "pr", "member"), async (req, res) => {
  const meeting = await Meeting.findById(req.params.id).lean();
  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }
  res.json(mapMeeting(meeting));
});

// POST /api/meetings - create meeting (admin)
router.post("/", authRequired, requireRole("admin"), async (req, res) => {
  try {
    const { title, description, start_time, end_time, type, meet_link, location_name, latitude, longitude } = req.body;
    if (!title || !start_time || !end_time || !type) {
      return res.status(400).json({ message: "Title, times and type are required" });
    }

    const start = new Date(start_time);
    const end = new Date(end_time);
    const token = generateToken();

    const meeting = await Meeting.create({
      title,
      description,
      start_time: start,
      end_time: end,
      type,
      meet_link: type === "online" ? meet_link : null,
      location_name: location_name || "TBD",
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      qr_token: token,
      qr_expires_at: end,
      is_active: true,
      created_by: req.user.id,
    });

    res.status(201).json(mapMeeting(meeting.toObject()));
  } catch (err) {
    console.error("Create meeting error", err);
    res.status(500).json({ message: "Failed to create meeting" });
  }
});

// PATCH /api/meetings/:id/toggle-active
router.patch("/:id/toggle-active", authRequired, requireRole("admin", "pr"), async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }
  meeting.is_active = !meeting.is_active;
  await meeting.save();
  res.json(mapMeeting(meeting.toObject()));
});

// POST /api/meetings/:id/refresh-token - generate a new QR token
router.post("/:id/refresh-token", authRequired, requireRole("admin", "pr"), async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  meeting.qr_token = generateToken();
  const oneHour = 60 * 60 * 1000;
  meeting.qr_expires_at = new Date(Date.now() + oneHour);
  await meeting.save();

  res.json({
    id: meeting._id.toString(),
    qr_token: meeting.qr_token,
    qr_expires_at: meeting.qr_expires_at,
  });
});

// DELETE /api/meetings/:id - delete meeting (admin)
router.delete("/:id", authRequired, requireRole("admin"), async (req, res) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  // Remove related attendance records for this meeting
  await Attendance.deleteMany({ meeting_id: meeting._id });
  await meeting.deleteOne();

  return res.json({ message: "Meeting deleted" });
});

// GET /api/meetings/:id/summary - for dashboard/report quick info
router.get("/:id/summary", authRequired, requireRole("admin", "pr"), async (req, res) => {
  const meetingId = req.params.id;
  const meeting = await Meeting.findById(meetingId).lean();
  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  const attendanceCount = await Attendance.countDocuments({ meeting_id: meeting._id });

  res.json({
    meeting,
    stats: {
      attendanceCount,
    },
  });
});

export default router;

