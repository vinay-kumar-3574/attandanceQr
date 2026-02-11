import express from "express";
import { Meeting } from "../models/Meeting.js";
import { Attendance } from "../models/Attendance.js";
import { User } from "../models/User.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// GET /api/reports/overview - for dashboard cards
router.get("/overview", authRequired, requireRole("admin"), async (_req, res) => {
  const [totalMembers, totalMeetings, totalAttendance, activeMeetings] = await Promise.all([
    User.countDocuments({ role: "member" }),
    Meeting.countDocuments(),
    Attendance.countDocuments(),
    Meeting.countDocuments({ is_active: true }),
  ]);

  const overallRate =
    totalMembers > 0 && totalMeetings > 0 ? Math.round((totalAttendance / (totalMembers * totalMeetings)) * 100) : 0;

  res.json({
    totalMembers,
    totalMeetings,
    activeMeetings,
    overallRate,
  });
});

// GET /api/reports/meeting/:id - detailed attendance for a meeting
router.get("/meeting/:id", authRequired, requireRole("admin", "pr"), async (req, res) => {
  const meeting = await Meeting.findById(req.params.id).lean();
  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  const attendance = await Attendance.find({ meeting_id: meeting._id }).lean();
  const totalMembers = await User.countDocuments({ role: "member" });
  const rate = totalMembers > 0 ? Math.round((attendance.length / totalMembers) * 100) : 0;

  res.json({
    meeting: {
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
    },
    totalMembers,
    totalAttended: attendance.length,
    rate,
    attendance: attendance.map((a) => ({
      id: a._id.toString(),
      user_name: a.user_name,
      user_email: a.user_email,
      timestamp: a.timestamp,
      latitude: a.latitude,
      longitude: a.longitude,
    })),
  });
});

// GET /api/reports/recent-attendance - last few attendance records (admin)
router.get("/recent-attendance", authRequired, requireRole("admin"), async (_req, res) => {
  const records = await Attendance.find({})
    .sort({ timestamp: -1 })
    .limit(5)
    .populate({ path: "meeting_id", select: "title" })
    .lean();

  const recent = records.map((r) => ({
    id: r._id.toString(),
    user_name: r.user_name,
    user_email: r.user_email,
    timestamp: r.timestamp,
    meetingTitle: r.meeting_id && typeof r.meeting_id === "object" ? r.meeting_id.title : undefined,
  }));

  res.json(recent);
});

export default router;

