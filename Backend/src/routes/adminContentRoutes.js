// Admin routes for posts, claims and dashboard stats.
// Mounted on /api/admin in app.js (the users routes stay in adminRoutes.js).
const express = require('express');
const router = express.Router();

const {
  getAllPosts,
  approvePost,
  rejectPost,
  deletePost,
  getAllClaims,
  approveClaim,
  rejectClaim,
  getStats,
} = require('../controllers/adminContentController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getStats);

router.get('/posts', getAllPosts);
router.patch('/posts/:id/approve', approvePost);
router.patch('/posts/:id/reject', rejectPost);
router.delete('/posts/:id', deletePost);

router.get('/claims', getAllClaims);
router.patch('/claims/:id/approve', approveClaim);
router.patch('/claims/:id/reject', rejectClaim);

module.exports = router;
