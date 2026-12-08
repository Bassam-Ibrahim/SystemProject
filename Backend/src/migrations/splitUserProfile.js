require("dotenv").config();

const dns = require("node:dns");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const mongoose = require("mongoose");
const User = require("../models/User");
const Profile = require("../models/Profile");

const PROFILE_FIELDS = [
  "fullName",
  "nationalId",
  "profession",
  "college",
  "department",
  "phone",
  "profileImage",
];

async function migrate() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing from .env");

  await mongoose.connect(process.env.MONGODB_URI);
  await Profile.init(); // Ensure the unique one-profile-per-user index exists before copying data.
  const users = await User.collection.find({}).toArray();
  let migrated = 0;
  let alreadySeparated = 0;

  for (const user of users) {
    const existingProfile = await Profile.collection.findOne({ user: user._id });

    if (!existingProfile) {
      if (typeof user.fullName !== "string" || !user.fullName.trim()) {
        throw new Error(`Cannot migrate user ${user._id}: legacy fullName is missing. No legacy fields were removed.`);
      }

      const profile = { user: user._id, fullName: user.fullName.trim() };
      for (const field of PROFILE_FIELDS) {
        if (field !== "fullName" && user[field] !== undefined) profile[field] = user[field];
      }
      profile.createdAt = user.createdAt || new Date();
      profile.updatedAt = new Date();

      await Profile.collection.insertOne(profile);
      migrated += 1;
    } else {
      alreadySeparated += 1;
    }

    // Remove duplicated personal data only after a Profile document is confirmed.
    await User.collection.updateOne(
      { _id: user._id },
      { $unset: Object.fromEntries(PROFILE_FIELDS.map((field) => [field, ""])) }
    );
  }

  const remaining = await User.collection.countDocuments({
    $or: PROFILE_FIELDS.map((field) => ({ [field]: { $exists: true } })),
  });

  console.log(`Migration complete. Profiles created: ${migrated}. Existing profiles retained: ${alreadySeparated}.`);
  console.log(`Users still containing legacy profile fields: ${remaining}.`);
  if (remaining !== 0) throw new Error("Migration verification failed: legacy fields remain on User documents.");
}

migrate()
  .catch((error) => {
    console.error("User/Profile migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
