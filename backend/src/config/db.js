import mongoose from "mongoose";

const DEFAULT_URI = "mongodb://127.0.0.1:27017/attendqr";

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || DEFAULT_URI;

  mongoose.set("strictQuery", true);

  await mongoose.connect(mongoUri, {
    autoIndex: true,
  });

  console.log("Connected to MongoDB");
}

