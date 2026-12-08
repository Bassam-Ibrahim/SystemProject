const mongoose = require("mongoose");
const User = require("../models/User");
const Profile = require("../models/Profile");

const USER_TYPES = ["student", "staff"];
const profilePopulate = { path: "profile", select: "fullName college department phone profession profileImage user" };
const actorPopulate = {
  path: "approvedBy",
  select: "email",
  populate: { path: "profile", select: "fullName user" },
};

const serializeAdminUser = (user) => {
  const data = typeof user.toObject === "function" ? user.toObject({ virtuals: true }) : user;
  const { profile, ...accountData } = data;
  const personalData = profile || {};
  const serializeActor = (actor) => {
    if (!actor || typeof actor !== "object") return actor;
    const { profile: actorProfile, ...actorData } = actor;
    return { ...actorData, fullName: actorProfile?.fullName || "" };
  };

  return {
    ...accountData,
    fullName: personalData.fullName || "",
    college: personalData.college || "",
    department: personalData.department || "",
    phone: personalData.phone || "",
    profession: personalData.profession || "",
    profileImage: personalData.profileImage || null,
    approvedBy: serializeActor(data.approvedBy),
    blockedBy: serializeActor(data.blockedBy),
  };
};

const populateUserProfiles = (query) =>
  query.populate(profilePopulate)
    .populate(actorPopulate)
    .populate({
      path: "blockedBy",
      select: "email",
      populate: { path: "profile", select: "fullName user" },
    });

const getAllUsers = async (req, res) => {
  try {
    const { search, accountType, status } = req.query;
    const filter = { accountType: { $in: USER_TYPES } };

    if (accountType && accountType !== "all") {
      if (!USER_TYPES.includes(accountType)) {
        return res.status(400).json({ success: false, message: "Invalid account type" });
      }
      filter.accountType = accountType;
    }

    if (status && status !== "all") {
      if (status === "blocked") filter.isBlocked = true;
      else if (["pending", "approved", "rejected"].includes(status)) {
        filter.status = status;
        filter.isBlocked = false;
      } else {
        return res.status(400).json({ success: false, message: "Invalid user status" });
      }
    }

    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matchingProfiles = await Profile.find({
        fullName: { $regex: escapedSearch, $options: "i" },
      }).distinct("user");
      filter.$or = [
        { email: { $regex: escapedSearch, $options: "i" } },
        { _id: { $in: matchingProfiles } },
      ];
    }

    const users = await populateUserProfiles(
      User.find(filter).sort({ createdAt: -1 })
    ).lean();

    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(serializeAdminUser),
    });
  } catch (error) {
    console.error("Get all users error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const getPendingUsers = async (req, res) => {
  try {
    const users = await populateUserProfiles(
      User.find({ status: "pending", accountType: { $in: USER_TYPES } }).sort({ createdAt: -1 })
    );
    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(serializeAdminUser),
    });
  } catch (error) {
    console.error("Get pending users error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const findManagedUser = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return User.findOne({ _id: id, accountType: { $in: USER_TYPES } }).populate(profilePopulate);
};

const approveUser = async (req, res) => {
  try {
    const user = await findManagedUser(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.isBlocked) return res.status(400).json({ success: false, message: "Unblock the user before approving the account" });
    if (user.status !== "pending") return res.status(400).json({ success: false, message: "User is not pending approval" });

    user.status = "approved";
    user.approvedAt = new Date();
    user.approvedBy = req.user.userId;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User approved successfully",
      user: { id: user._id, fullName: user.profile?.fullName || "", email: user.email, accountType: user.accountType, status: user.status, isBlocked: user.isBlocked, approvedAt: user.approvedAt },
    });
  } catch (error) {
    console.error("Approve user error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const rejectUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    const user = await findManagedUser(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.status !== "pending") return res.status(400).json({ success: false, message: "User is not pending approval" });

    user.status = "rejected";
    user.approvedAt = null;
    user.approvedBy = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User rejected successfully",
      user: { id: user._id, fullName: user.profile?.fullName || "", email: user.email, accountType: user.accountType, status: user.status, isBlocked: user.isBlocked },
    });
  } catch (error) {
    console.error("Reject user error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const blockUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    const user = await findManagedUser(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.status !== "approved") return res.status(400).json({ success: false, message: "Only approved users can be blocked" });
    if (user.isBlocked) return res.status(400).json({ success: false, message: "User is already blocked" });

    user.isBlocked = true;
    user.blockedAt = new Date();
    user.blockedBy = req.user.userId;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User blocked successfully",
      user: { id: user._id, fullName: user.profile?.fullName || "", email: user.email, status: user.status, isBlocked: user.isBlocked, blockedAt: user.blockedAt },
    });
  } catch (error) {
    console.error("Block user error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const unblockUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    const user = await findManagedUser(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (!user.isBlocked) return res.status(400).json({ success: false, message: "User is not blocked" });

    user.isBlocked = false;
    user.blockedAt = null;
    user.blockedBy = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User unblocked successfully",
      user: { id: user._id, fullName: user.profile?.fullName || "", email: user.email, status: user.status, isBlocked: user.isBlocked },
    });
  } catch (error) {
    console.error("Unblock user error:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { getAllUsers, getPendingUsers, approveUser, rejectUser, blockUser, unblockUser };
