import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB } from "../src/config/db.js";
import { User } from "../src/models/User.js";
import { Meeting } from "../src/models/Meeting.js";

async function main() {
  dotenv.config({
    path: new URL("../.env", import.meta.url).pathname,
  });

  await connectDB();

  const defaultPassword = "password123";
  const password_hash = await bcrypt.hash(defaultPassword, 10);

  console.log("Seeding users...");

  const adminEmail = "admin@example.com";
  const prEmail = "pr@example.com";

  const [admin, pr] = await Promise.all([
    User.findOneAndUpdate(
      { email: adminEmail },
      { $setOnInsert: { full_name: "Admin User", role: "admin", password_hash } },
      { new: true, upsert: true },
    ),
    User.findOneAndUpdate(
      { email: prEmail },
      { $setOnInsert: { full_name: "PR User", role: "pr", password_hash } },
      { new: true, upsert: true },
    ),
  ]);

  const memberEmails = [
    "member1@example.com",
    "member2@example.com",
    "member3@example.com",
    "member4@example.com",
    "member5@example.com",
  ];

  const memberPromises = memberEmails.map((email, index) =>
    User.findOneAndUpdate(
      { email },
      {
        $setOnInsert: {
          full_name: `Member ${index + 1}`,
          role: "member",
          password_hash,
        },
      },
      { new: true, upsert: true },
    ),
  );

  const members = await Promise.all(memberPromises);

  console.log(
    `Seeded users: admin=${admin.email}, pr=${pr.email}, members=${members
      .map((m) => m.email)
      .join(", ")}`,
  );

  console.log("Seeding meetings...");
  const now = Date.now();

  const existingMeetings = await Meeting.countDocuments();
  if (existingMeetings === 0) {
    const meetingsToCreate = [
      {
        title: "Full Stack Development - Java Class",
        description: "Weekly deep-dive into backend and Java fundamentals.",
        start_time: new Date(now + 15 * 60 * 1000),
        end_time: new Date(now + 75 * 60 * 1000),
        type: "offline",
        meet_link: null,
        location_name: "Lab 101",
        latitude: null,
        longitude: null,
        qr_token: "tk_seed_java_class",
        qr_expires_at: new Date(now + 75 * 60 * 1000),
        is_active: true,
        created_by: admin._id,
      },
      {
        title: "Weekly PR Sync",
        description: "PR team sync for upcoming events and announcements.",
        start_time: new Date(now + 24 * 60 * 60 * 1000),
        end_time: new Date(now + 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        type: "online",
        meet_link: "https://meet.google.com/example-pr-sync",
        location_name: "Virtual",
        latitude: null,
        longitude: null,
        qr_token: "tk_seed_pr_sync",
        qr_expires_at: new Date(now + 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        is_active: true,
        created_by: admin._id,
      },
      {
        title: "Monthly All Hands",
        description: "All members monthly town hall.",
        start_time: new Date(now + 7 * 24 * 60 * 60 * 1000),
        end_time: new Date(now + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        type: "offline",
        meet_link: null,
        location_name: "Main Auditorium",
        latitude: null,
        longitude: null,
        qr_token: "tk_seed_all_hands",
        qr_expires_at: new Date(now + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        is_active: true,
        created_by: admin._id,
      },
    ];

    await Meeting.insertMany(meetingsToCreate);
    console.log("Seeded default meetings.");
  } else {
    console.log(`Meetings already exist (${existingMeetings}), skipping meeting seed.`);
  }

  console.log("Seed completed. Default password for all seeded users is: password123");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

