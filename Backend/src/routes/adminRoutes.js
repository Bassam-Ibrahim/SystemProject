
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getPendingUsers,
  approveUser,
  rejectUser,
  blockUser,
  unblockUser,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// All routes require an authenticated Admin
router.use(protect, authorize("admin"));

// Get all students and staff, with optional filters
router.get("/users", getAllUsers);

// Get pending registration requests
router.get("/pending-users", getPendingUsers);

// Approve a user
router.patch("/users/:id/approve", approveUser);

// Reject a user
router.patch("/users/:id/reject", rejectUser);

// Block a user
router.patch("/users/:id/block", blockUser);

// Unblock a user
router.patch("/users/:id/unblock", unblockUser);

module.exports = router;
