const express = require('express');
const router = express.Router();

const {
  getReviews,
  createTransactionReview,
  getUserTransactionReviews,
  getMyReviewedClaims,
} = require('../controllers/reviewController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Public reviews page (logged-in users)
router.get('/', getReviews);

// Reviews received by a specific user
router.get('/users/:userId', getUserTransactionReviews);

// Claims already reviewed by current user
router.get('/mine/claims', getMyReviewedClaims);

// Submit a transaction review
router.post(
  '/transaction/:claimId',
  authorize('student', 'staff'),
  createTransactionReview
);

module.exports = router;