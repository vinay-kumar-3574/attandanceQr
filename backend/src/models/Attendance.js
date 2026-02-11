import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    meeting_id: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    user_name: { type: String, required: true },
    user_email: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    source: { type: String, enum: ["qr", "scanner"], default: "qr" },
  },
  {
    timestamps: true,
  },
);

attendanceSchema.index({ meeting_id: 1, user_id: 1 }, { unique: true });

export const Attendance = mongoose.model("Attendance", attendanceSchema);

