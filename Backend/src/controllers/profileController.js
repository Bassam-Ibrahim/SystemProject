const User = require("../models/User");
const Profile = require("../models/Profile");
const fs = require("fs");
const path = require("path");

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const profile = await Profile.findOne({ user: user._id }).select("+nationalId");
    if (!profile) return res.status(404).json({ success: false, message: "User profile not found" });

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: profile.fullName,
        email: user.email,
        accountType: user.accountType,
        nationalId: profile.nationalId,
        college: profile.college,
        department: profile.department,
        phone: profile.phone,
        profession: profile.profession,
        status: user.status,
        profileImage: profile.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { fullName, college, department, phone, profession } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const profile = await Profile.findOne({ user: user._id });
    if (!profile) return res.status(404).json({ success: false, message: "User profile not found" });

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || fullName.trim().length < 2) {
        return res.status(400).json({ success: false, message: "Invalid full name" });
      }
      profile.fullName = fullName.trim();
    }

    if (college !== undefined && user.accountType !== "admin") {
      if (typeof college !== "string" || !college.trim()) return res.status(400).json({ success: false, message: "Invalid college" });
      profile.college = college.trim();
    }

    if (department !== undefined && user.accountType !== "admin") {
      if (typeof department !== "string" || !department.trim()) return res.status(400).json({ success: false, message: "Invalid department" });
      profile.department = department.trim();
    }

    if (phone !== undefined && user.accountType !== "admin") {
      if (typeof phone !== "string" || !/^[+0-9\s()-]{7,20}$/.test(phone.trim())) {
        return res.status(400).json({ success: false, message: "Invalid mobile number" });
      }
      profile.phone = phone.trim();
    }

    if (profession !== undefined && user.accountType === "staff") {
      if (typeof profession !== "string" || profession.trim().length < 2) return res.status(400).json({ success: false, message: "Invalid profession" });
      profile.profession = profession.trim();
    }

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        fullName: profile.fullName,
        email: user.email,
        accountType: user.accountType,
        college: profile.college,
        department: profile.department,
        phone: profile.phone,
        profession: profile.profession,
        status: user.status,
        profileImage: profile.profileImage,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Please select an image" });

    const user = await User.findById(req.user.userId);
    if (!user) {
      fs.unlink(req.file.path, () => {});
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const profile = await Profile.findOne({ user: user._id });
    if (!profile) {
      fs.unlink(req.file.path, () => {});
      return res.status(404).json({ success: false, message: "User profile not found" });
    }

    const oldImage = profile.profileImage;
    profile.profileImage = `/uploads/profiles/${req.file.filename}`;
    await profile.save();

    if (oldImage && oldImage.startsWith("/uploads/profiles/")) {
      const oldImagePath = path.join(__dirname, "../../uploads/profiles", path.basename(oldImage));
      if (fs.existsSync(oldImagePath)) {
        fs.unlink(oldImagePath, (error) => {
          if (error) console.error("Old profile image deletion error:", error.message);
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile image uploaded successfully",
      profileImage: profile.profileImage,
      user: { id: user._id, fullName: profile.fullName, profileImage: profile.profileImage },
    });
  } catch (error) {
    console.error("Upload profile image error:", error.message);
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { getProfile, updateProfile, uploadProfileImage };
