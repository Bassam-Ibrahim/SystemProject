const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { isValidId } = require('../utils/helpers');
const { serializeMyClaim } = require('../utils/serializers');

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

// POST /api/claims   body: { itemIds: [..], note?: "..." }
// One claim document is created for every selected item.
const createClaims = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { itemIds, note } = req.body || {};

    if (!Array.isArray(itemIds) || itemIds.length === 0 || itemIds.length > 20) {
      return fail(res, 400, 'Select between 1 and 20 items');
    }

    if (!itemIds.every(isValidId)) return fail(res, 400, 'Invalid item ID');

    const uniqueIds = [...new Set(itemIds)];

    let noteText = '';

    if (note !== undefined && note !== null) {
      if (typeof note !== 'string') return fail(res, 400, 'Invalid note');

      noteText = note.trim();

      if (noteText.length > 300) {
        return fail(res, 400, 'The note must be 300 characters or less');
      }
    }

    const items = await Item.find({ _id: { $in: uniqueIds } });

    if (items.length !== uniqueIds.length) {
      return fail(res, 404, 'One or more items were not found');
    }

    for (const item of items) {
      if (String(item.user) === userId) {
        return fail(res, 400, 'You cannot claim your own post');
      }

      const claimable =
        item.type === 'found' &&
        item.status === 'found' &&
        item.reviewStatus === 'approved';

      if (!claimable) {
        return fail(res, 400, `"${item.title}" is not available for claims`);
      }
    }

    const existing = await Claim.find({
      claimant: userId,
      item: { $in: uniqueIds },
      status: 'pending',
    }).select('item');

    if (existing.length > 0) {
      const duplicate = items.find((item) => String(item._id) === String(existing[0].item));

      return fail(res, 409, `You already have a pending claim for "${duplicate.title}"`);
    }

    const claims = await Claim.insertMany(
      uniqueIds.map((itemId) => ({
        item: itemId,
        claimant: userId,
        proofDescription: noteText,
      }))
    );

    return res.status(201).json({
      success: true,
      message: `Claim submitted for ${claims.length} item${claims.length > 1 ? 's' : ''}`,
      count: claims.length,
      claims: claims.map((claim) => ({
        id: String(claim._id),
        item: String(claim.item),
        status: claim.status,
        createdAt: claim.createdAt,
      })),
    });
  } catch (error) {
    if (error.name === 'ValidationError') return fail(res, 400, error.message);

    console.error('Create claims error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// GET /api/claims/mine
const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user.userId })
      .populate('item', 'title category location imageUrl status')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims: claims.map(serializeMyClaim),
    });
  } catch (error) {
    console.error('Get my claims error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

module.exports = { createClaims, getMyClaims };
