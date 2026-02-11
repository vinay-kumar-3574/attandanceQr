import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import { connectDB } from "./src/config/db.js";
import authRoutes from "./src/routes/auth.js";
import memberRoutes from "./src/routes/members.js";
import meetingRoutes from "./src/routes/meetings.js";
import attendanceRoutes from "./src/routes/attendance.js";
import reportRoutes from "./src/routes/reports.js";
import feedbackRoutes from "./src/routes/feedback.js";

// Load .env that sits next to this file (backend/.env)
dotenv.config({
  path: new URL("./.env", import.meta.url).pathname,
});

const app = express();
const PORT = process.env.PORT || 5000;

// CORS config – allow any frontend origin (we use Authorization header, not cookies)
app.use(
  cors({
    origin: true, // reflect the request Origin header
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/feedback", feedbackRoutes);

// Global error handler (very simple)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error",
  });
});

// Start server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });

