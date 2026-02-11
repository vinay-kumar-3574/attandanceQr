import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    start_time: { type: Date, required: true },
    end_time: { type: Date, required: true },
    type: { type: String, enum: ["offline", "online"], required: true },
    meet_link: { type: String, default: null },
    location_name: { type: String, default: "TBD" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    qr_token: { type: String, required: true },
    qr_expires_at: { type: Date, required: true },
    is_active: { type: Boolean, default: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  },
);

meetingSchema.index({ is_active: 1, end_time: 1 });
meetingSchema.index({ qr_token: 1 }, { unique: true });

export const Meeting = mongoose.model("Meeting", meetingSchema);

