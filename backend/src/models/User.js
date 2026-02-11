import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    // unique: true already creates the email index; we don't need a separate schema.index
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "pr", "member"],
      required: true,
      default: "member",
    },
  },
  {
    timestamps: true,
  },
);

export const User = mongoose.model("User", userSchema);

