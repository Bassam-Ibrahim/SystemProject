
const Item = require('../models/Item');
const Claim = require('../models/Claim');

const {
  isValidId,
  isOwnUploadedImage,
} = require('../utils/helpers');
const { getOwnedItemImagePublicId } = require('../utils/cloudinary');

const {
  serializeMyClaim,
} = require('../utils/serializers');

const fail = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

// A post can receive claims while it is approved and still waiting.
const isClaimable = (item) =>
  item.reviewStatus === 'approved' &&
  (
    (item.type === 'found' && item.status === 'found') ||
    (item.type === 'lost' && item.status === 'missing')
  );

// POST /api/claims
// body: { itemIds: [], note?: "", evidenceImage?: "" }
const createClaims = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { itemIds, note, evidenceImage } = req.body || {};

    if (
      !Array.isArray(itemIds) ||
      itemIds.length === 0 ||
      itemIds.length > 20
    ) {
      return fail(res, 400, 'Select between 1 and 20 items');
    }

    if (!itemIds.every(isValidId)) {
      return fail(res, 400, 'Invalid item ID');
    }

    const uniqueIds = [...new Set(itemIds)];

    let noteText = '';

    if (note !== undefined && note !== null) {
      if (typeof note !== 'string') {
        return fail(res, 400, 'Invalid note');
      }

      noteText = note.trim();

      if (noteText.length > 300) {
        return fail(
          res,
          400,
          'The note must be 300 characters or less'
        );
      }
    }

    let evidenceUrl = '';
    let evidenceImagePublicId = '';

    if (
      evidenceImage !== undefined &&
      evidenceImage !== null &&
      evidenceImage !== ''
    ) {
      if (!isOwnUploadedImage(evidenceImage, userId)) {
        return fail(res, 400, 'Invalid evidence image');
      }

      evidenceUrl = evidenceImage;
      evidenceImagePublicId = getOwnedItemImagePublicId(evidenceImage, userId) || '';
    }

    const items = await Item.find({
      _id: { $in: uniqueIds },
    });

    if (items.length !== uniqueIds.length) {
      return fail(res, 404, 'One or more items were not found');
    }

    for (const item of items) {
      if (String(item.user) === String(userId)) {
        return fail(
          res,
          400,
          'You cannot send a claim on your own post'
        );
      }

      if (!isClaimable(item)) {
        return fail(
          res,
          400,
          `"${item.title}" is no longer available`
        );
      }
    }

    // A pending OR approved claim blocks another claim
    // for the same item.
    const existing = await Claim.find({
      claimant: userId,
      item: { $in: uniqueIds },
      status: { $in: ['pending', 'approved'] },
    }).select('item status');

    if (existing.length > 0) {
      const existingItem = items.find(
        (item) =>
          String(item._id) === String(existing[0].item)
      );

      return fail(
        res,
        409,
        `A ${existing[0].status} request already exists for "${
          existingItem?.title || 'this item'
        }"`
      );
    }

    // Also prevent a new claim if another user already has
    // an approved claim for one of these items.
    const alreadyApproved = await Claim.findOne({
      item: { $in: uniqueIds },
      status: 'approved',
    }).select('item');

    if (alreadyApproved) {
      return fail(
        res,
        409,
        'One of the selected items already has an approved claim'
      );
    }

    const claims = await Claim.insertMany(
      uniqueIds.map((itemId) => ({
        item: itemId,
        claimant: userId,
        proofDescription: noteText,
        evidenceImage: evidenceUrl,
        evidenceImagePublicId,
      }))
    );

    return res.status(201).json({
      success: true,
      message: `Submitted for ${claims.length} item${
        claims.length > 1 ? 's' : ''
      }`,
      count: claims.length,
      claims: claims.map((claim) => ({
        id: String(claim._id),
        item: String(claim.item),
        status: claim.status,
        createdAt: claim.createdAt,
      })),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return fail(res, 400, error.message);
    }

    console.error('Create claims error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// GET /api/claims/mine
// Returns claims submitted by the current user
// AND claims submitted on the current user's posts.
const getMyClaims = async (req, res) => {
  try {
    const userId = req.user.userId;

    const myItems = await Item.find({
      user: userId,
    }).select('_id');

    const myItemIds = myItems.map((item) => item._id);

    const claims = await Claim.find({
      $or: [
        { claimant: userId },
        { item: { $in: myItemIds } },
      ],
    })
      .populate({ path: 'claimant', select: 'email', populate: { path: 'profile', select: 'fullName phone user' } })
      .populate({
        path: 'item',
        select: 'title type category location imageUrl status user',
        populate: {
          path: 'user',
          select: 'email',
          populate: { path: 'profile', select: 'fullName phone user' },
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims: claims.map((claim) =>
        serializeMyClaim(claim, userId)
      ),
    });
  } catch (error) {
    console.error('Get my claims error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// PATCH /api/claims/:id/confirm-return
// The post owner and claimant must both confirm.
// The item becomes returned only after both confirmations.
const confirmReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = String(req.user.userId);

    if (!isValidId(id)) {
      return fail(res, 400, 'Invalid claim ID');
    }

    const claim = await Claim.findById(id).populate({
      path: 'item',
      select: 'title type status user',
    });

    if (!claim) {
      return fail(res, 404, 'Claim not found');
    }

    if (!claim.item) {
      return fail(res, 404, 'The related item no longer exists');
    }

    if (claim.status !== 'approved') {
      return fail(
        res,
        400,
        'Only approved claims can be confirmed'
      );
    }

    if (claim.completedAt) {
      return fail(
        res,
        400,
        'This return process is already completed'
      );
    }

    const claimantId = String(claim.claimant);
    const postOwnerId = String(claim.item.user);

    const isClaimant = claimantId === userId;
    const isPostOwner = postOwnerId === userId;

    if (!isClaimant && !isPostOwner) {
      return fail(
        res,
        403,
        'You are not part of this claim'
      );
    }

    const now = new Date();

    if (isClaimant) {
      if (claim.claimantConfirmedAt) {
        return fail(
          res,
          409,
          'You have already confirmed this return'
        );
      }

      claim.claimantConfirmedAt = now;
    }

    if (isPostOwner) {
      if (claim.postOwnerConfirmedAt) {
        return fail(
          res,
          409,
          'You have already confirmed this return'
        );
      }

      claim.postOwnerConfirmedAt = now;
    }

    await claim.save();

    // Reload to check both confirmations.
    const updatedClaim = await Claim.findById(claim._id);

    const bothConfirmed =
      Boolean(updatedClaim.claimantConfirmedAt) &&
      Boolean(updatedClaim.postOwnerConfirmedAt);

    if (bothConfirmed && !updatedClaim.completedAt) {
      const item = await Item.findById(updatedClaim.item);

      if (!item) {
        return fail(res, 404, 'The related item no longer exists');
      }

      item.status = 'returned';
      await item.save();

      updatedClaim.completedAt = new Date();
      await updatedClaim.save();
    }

    const finalClaim = await Claim.findById(id)
      .populate({ path: 'claimant', select: 'email', populate: { path: 'profile', select: 'fullName phone user' } })
      .populate({
        path: 'item',
        select: 'title type category location imageUrl status user',
        populate: {
          path: 'user',
          select: 'email',
          populate: { path: 'profile', select: 'fullName phone user' },
        },
      })
      .lean();

    return res.status(200).json({
      success: true,
      message: finalClaim.completedAt
        ? 'Return completed successfully. Both parties confirmed.'
        : 'Your confirmation was saved. Waiting for the other party.',
      claim: serializeMyClaim(finalClaim, userId),
    });
  } catch (error) {
    console.error('Confirm return error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

module.exports = {
  createClaims,
  getMyClaims,
  confirmReturn,
};
