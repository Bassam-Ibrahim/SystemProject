const Review = require('../models/Review');
const Claim = require('../models/Claim');
const Item = require('../models/Item');

const fail = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

// GET /api/reviews
// كل التقييمات العامة الخاصة بالمعاملات المكتملة
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      reviewType: 'transaction',
    })
      .populate({ path: 'author', populate: { path: 'profile', select: 'fullName user' } })
      .populate({ path: 'recipient', populate: { path: 'profile', select: 'fullName user' } })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews: reviews.map((review) => ({
        id: String(review._id),
        rating: review.rating,
        comment: review.comment,
        author: {
          id: String(review.author?._id || ''),
          fullName: review.author?.profile?.fullName || 'Anonymous',
        },
        recipient: {
          id: String(review.recipient?._id || ''),
          fullName: review.recipient?.profile?.fullName || 'User',
        },
        createdAt: review.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get reviews error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// POST /api/reviews/transaction/:claimId
const createTransactionReview = async (req, res) => {
  try {
    const { claimId } = req.params;
    const { rating, comment } = req.body || {};
    const userId = String(req.user.userId);

    // Validate rating
    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return fail(
        res,
        400,
        'Rating must be a whole number from 1 to 5'
      );
    }

    // Validate comment
    if (typeof comment !== 'string') {
      return fail(res, 400, 'Comment is required');
    }

    const text = comment.trim();

    if (text.length < 5 || text.length > 500) {
      return fail(
        res,
        400,
        'Comment must be between 5 and 500 characters'
      );
    }

    // Find claim
    const claim = await Claim.findById(claimId);

    if (!claim) {
      return fail(res, 404, 'Claim not found');
    }

    // Both parties must confirm the handover
    if (
      !claim.completedAt ||
      !claim.claimantConfirmedAt ||
      !claim.postOwnerConfirmedAt
    ) {
      return fail(
        res,
        400,
        'Both parties must confirm the handover before reviewing'
      );
    }

    // Find related item
    const item = await Item.findById(claim.item);

    if (!item) {
      return fail(res, 404, 'Item not found');
    }

    const claimantId = String(claim.claimant);
    const postOwnerId = String(item.user);

    let recipientId;

    if (userId === claimantId) {
      recipientId = postOwnerId;
    } else if (userId === postOwnerId) {
      recipientId = claimantId;
    } else {
      return fail(
        res,
        403,
        'You are not part of this transaction'
      );
    }

    if (userId === recipientId) {
      return fail(res, 400, 'You cannot review yourself');
    }

    // Prevent duplicate reviews
    const existingReview = await Review.findOne({
      claim: claimId,
      author: userId,
    });

    if (existingReview) {
      return fail(
        res,
        409,
        'You have already reviewed this transaction'
      );
    }

    const review = await Review.create({
      author: userId,
      recipient: recipientId,
      claim: claimId,
      reviewType: 'transaction',
      rating,
      comment: text,
    });

    await review.populate({ path: 'author', populate: { path: 'profile', select: 'fullName user' } });
    await review.populate({ path: 'recipient', populate: { path: 'profile', select: 'fullName user' } });

    return res.status(201).json({
      success: true,
      message: 'Your review was submitted successfully',
      review: {
        id: String(review._id),
        rating: review.rating,
        comment: review.comment,
        author: {
          id: String(review.author._id),
          fullName: review.author.profile.fullName,
        },
        recipient: {
          id: String(review.recipient._id),
          fullName: review.recipient.profile.fullName,
        },
        createdAt: review.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return fail(
        res,
        409,
        'You have already reviewed this transaction'
      );
    }

    console.error('Create transaction review error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// GET /api/reviews/users/:userId
// التقييمات التي استقبلها مستخدم معين
const getUserTransactionReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      recipient: req.params.userId,
      reviewType: 'transaction',
    })
      .populate({ path: 'author', populate: { path: 'profile', select: 'fullName user' } })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews: reviews.map((review) => ({
        id: String(review._id),
        rating: review.rating,
        comment: review.comment,
        author: review.author?.profile?.fullName || 'Anonymous',
        createdAt: review.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get user reviews error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// GET /api/reviews/mine/claims
// نعرف من خلاله الـ Claims التي قيّمها المستخدم بالفعل
const getMyReviewedClaims = async (req, res) => {
  try {
    const reviews = await Review.find({
      author: req.user.userId,
      reviewType: 'transaction',
    })
      .select('claim')
      .lean();

    return res.status(200).json({
      success: true,
      reviewedClaimIds: reviews.map(
        (review) => String(review.claim)
      ),
    });
  } catch (error) {
    console.error('Get reviewed claims error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

module.exports = {
  getReviews,
  createTransactionReview,
  getUserTransactionReviews,
  getMyReviewedClaims,
};