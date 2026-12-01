const Review = require('../models/Review');
const { serializeReview } = require('../utils/serializers');

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

// GET /api/reviews
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('author', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews: reviews.map(serializeReview),
    });
  } catch (error) {
    console.error('Get reviews error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// POST /api/reviews   body: { rating: 1-5, comment }
const createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body || {};

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return fail(res, 400, 'Rating must be a whole number from 1 to 5');
    }

    if (typeof comment !== 'string') return fail(res, 400, 'Comment is required');

    const text = comment.trim();

    if (text.length < 5 || text.length > 500) {
      return fail(res, 400, 'Comment must be between 5 and 500 characters');
    }

    const review = await Review.create({
      author: req.user.userId,
      rating,
      comment: text,
    });

    await review.populate('author', 'fullName');

    return res.status(201).json({
      success: true,
      message: 'Review added',
      review: serializeReview(review),
    });
  } catch (error) {
    if (error.name === 'ValidationError') return fail(res, 400, error.message);

    console.error('Create review error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

module.exports = { getReviews, createReview };
