const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    nationalId: {
      type: String,
      select: false,
      match: [/^\d{14}$/, "National ID must contain exactly 14 digits"],
    },
    profession: { type: String, trim: true },
    college: { type: String, trim: true },
    department: { type: String, trim: true },
    phone: { type: String, trim: true },
    profileImage: { type: String, default: null },
    profileImagePublicId: { type: String, default: null },
  },
  { timestamps: true }
);

const Profile = mongoose.model("Profile", profileSchema);
module.exports = Profile;
