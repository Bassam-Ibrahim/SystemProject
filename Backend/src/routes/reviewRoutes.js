const express = require('express');
const router = express.Router();

const { getReviews, createReview } = require('../controllers/reviewController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, getReviews);
router.post('/', protect, authorize('student', 'staff'), createReview);

module.exports = router;
