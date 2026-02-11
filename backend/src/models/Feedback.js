import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    meeting_id: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true },
    submitted_by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    role: { type: String, enum: ["admin", "pr", "member"], required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, default: "" },
  },
  {
    timestamps: true,
  },
);

feedbackSchema.index({ meeting_id: 1 });

export const Feedback = mongoose.model("Feedback", feedbackSchema);

