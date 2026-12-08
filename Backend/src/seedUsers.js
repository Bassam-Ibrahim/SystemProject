require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
const Profile = require("./models/Profile");

const seedUsers = async () => {
  try {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing from .env");
    await mongoose.connect(process.env.MONGODB_URI);

    const users = require("./seedUsers.json");
    for (const userData of users) {
      const email = userData.email.trim().toLowerCase();
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        const existingProfile = await Profile.findOne({ user: existingUser._id });
        if (!existingProfile && userData.fullName) {
          const profileData = {
            user: existingUser._id,
            fullName: userData.fullName,
            college: userData.college,
            department: userData.department,
            phone: userData.phone,
          };
          if (existingUser.accountType === "student") profileData.nationalId = userData.nationalId;
          if (existingUser.accountType === "staff") profileData.profession = userData.profession;
          await Profile.create(profileData);
          console.log(`Created missing profile: ${email}`);
        } else {
          console.log(`Skipped: ${email} already exists`);
        }
        continue;
      }

      const accountType = userData.accountType;
      if (!["student", "staff"].includes(accountType)) {
        console.log(`Skipped: Invalid account type for ${email}`);
        continue;
      }
      if (accountType === "student" && !email.endsWith("@std.cu.edu.eg")) {
        console.log(`Skipped: Invalid student email ${email}`);
        continue;
      }
      if (accountType === "staff" && (!email.endsWith("@cu.edu.eg") || email.endsWith("@admin.cu.edu.eg"))) {
        console.log(`Skipped: Invalid staff email ${email}`);
        continue;
      }
      if (accountType === "student" && !/^\d{14}$/.test(userData.nationalId || "")) {
        console.log(`Skipped: Invalid national ID for ${email}`);
        continue;
      }
      if (accountType === "staff" && !userData.profession) {
        console.log(`Skipped: Missing profession for ${email}`);
        continue;
      }

      const passwordHash = await bcrypt.hash(userData.password, 12);
      const newUser = await User.create({ email, passwordHash, accountType, status: "approved" });
      const profileData = {
        user: newUser._id,
        fullName: userData.fullName,
        college: userData.college,
        department: userData.department,
        phone: userData.phone,
      };
      if (accountType === "student") profileData.nationalId = userData.nationalId;
      if (accountType === "staff") profileData.profession = userData.profession;

      try {
        await Profile.create(profileData);
      } catch (error) {
        await User.deleteOne({ _id: newUser._id });
        throw error;
      }
      console.log(`Created successfully: ${email}`);
    }
    console.log("User seeding completed!");
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
