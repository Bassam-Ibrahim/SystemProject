
const mongoose = require("mongoose");
const User = require("../models/User");

const USER_TYPES = ["student", "staff"];

// Fields safe to return to the admin frontend
const USER_FIELDS =
  "fullName email accountType college department phone profession profileImage status approvedAt approvedBy isBlocked blockedAt blockedBy createdAt updatedAt";

// GET ALL USERS WITH SEARCH AND FILTERS
const getAllUsers = async (req, res) => {
  try {
    const { search, accountType, status } = req.query;

    const filter = {
      accountType: { $in: USER_TYPES },
    };

    // Search by name or email
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { fullName: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Filter by account type
    if (accountType && accountType !== "all") {
      if (!USER_TYPES.includes(accountType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid account type",
        });
      }

      filter.accountType = accountType;
    }

    // Filter by status
    if (status && status !== "all") {
      if (status === "blocked") {
        filter.isBlocked = true;
      } else if (["pending", "approved", "rejected"].includes(status)) {
        filter.status = status;
        filter.isBlocked = false;
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid user status",
        });
      }
    }

    const users = await User.find(filter)
      .select(USER_FIELDS)
      .populate("approvedBy", "fullName")
      .populate("blockedBy", "fullName")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL PENDING USERS
const getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({
      status: "pending",
      accountType: { $in: USER_TYPES },
    })
      .select(USER_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get pending users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// APPROVE USER
const approveUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findOne({
      _id: id,
      accountType: { $in: USER_TYPES },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "Unblock the user before approving the account",
      });
    }

    if (user.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "User is not pending approval",
      });
    }

    user.status = "approved";
    user.approvedAt = new Date();
    user.approvedBy = req.user.userId;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User approved successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        accountType: user.accountType,
        status: user.status,
        isBlocked: user.isBlocked,
        approvedAt: user.approvedAt,
      },
    });
  } catch (error) {
    console.error("Approve user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// REJECT USER
const rejectUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findOne({
      _id: id,
      accountType: { $in: USER_TYPES },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "User is not pending approval",
      });
    }

    user.status = "rejected";
    user.approvedAt = null;
    user.approvedBy = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User rejected successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        accountType: user.accountType,
        status: user.status,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Reject user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// BLOCK USER
const blockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findOne({
      _id: id,
      accountType: { $in: USER_TYPES },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Only approved users can be blocked",
      });
    }

    if (user.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "User is already blocked",
      });
    }

    user.isBlocked = true;
    user.blockedAt = new Date();
    user.blockedBy = req.user.userId;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User blocked successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        status: user.status,
        isBlocked: user.isBlocked,
        blockedAt: user.blockedAt,
      },
    });
  } catch (error) {
    console.error("Block user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UNBLOCK USER
const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findOne({
      _id: id,
      accountType: { $in: USER_TYPES },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "User is not blocked",
      });
    }

    user.isBlocked = false;
    user.blockedAt = null;
    user.blockedBy = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User unblocked successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        status: user.status,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Unblock user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getAllUsers,
  getPendingUsers,
  approveUser,
  rejectUser,
  blockUser,
  unblockUser,
};
