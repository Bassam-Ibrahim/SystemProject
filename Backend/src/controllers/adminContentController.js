
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');
const Notification = require('../models/Notification');

const { isValidId } = require('../utils/helpers');

const {
  deleteClaimsForItem,
  removeImageIfUnused,
} = require('../utils/cleanup');

const {
  serializeAdminPost,
  serializeAdminClaim,
} = require('../utils/serializers');

const fail = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

const populateClaim = (query) =>
  query
    .populate({ path: 'claimant', select: 'email', populate: { path: 'profile', select: 'fullName phone user' } })
    .populate({
      path: 'item',
      select: 'title category type location user',
      populate: {
        path: 'user',
        select: 'email',
        populate: { path: 'profile', select: 'fullName user' },
      },
    });

// ===================== POSTS =====================

// GET /api/admin/posts
const getAllPosts = async (req, res) => {
  try {
    const posts = await Item.find()
      .populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: posts.length,
      posts: posts.map(serializeAdminPost),
    });
  } catch (error) {
    console.error('Admin get posts error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// Approve or reject a post
const reviewPost = (decision) => async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return fail(res, 400, 'Invalid post ID');
    }

    const item = await Item.findById(id).populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } });

    if (!item) {
      return fail(res, 404, 'Post not found');
    }

    if (item.reviewStatus !== 'pending') {
      return fail(res, 400, 'Post is not pending review');
    }

    item.reviewStatus = decision;
    item.reviewedBy = req.user.userId;
    item.reviewedAt = new Date();

    await item.save();

    return res.status(200).json({
      success: true,
      message: `Post ${decision} successfully`,
      post: serializeAdminPost(item),
    });
  } catch (error) {
    console.error(`Admin ${decision} post error:`, error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// PATCH /api/admin/posts/:id/approve | /reject
const approvePost = reviewPost('approved');
const rejectPost = reviewPost('rejected');

// DELETE /api/admin/posts/:id
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return fail(res, 400, 'Invalid post ID');
    }

    const item = await Item.findById(id);

    if (!item) {
      return fail(res, 404, 'Post not found');
    }

    await deleteClaimsForItem(item._id);
    await item.deleteOne();

    await removeImageIfUnused(item.imageUrl);

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error) {
    console.error('Admin delete post error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// ===================== CLAIMS =====================

// GET /api/admin/claims
const getAllClaims = async (req, res) => {
  try {
    const claims = await populateClaim(
      Claim.find()
    )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims: claims.map(serializeAdminClaim),
    });
  } catch (error) {
    console.error('Admin get claims error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// PATCH /api/admin/claims/:id/approve
// Admin approval does NOT mean the item has been returned.
// Both parties must confirm the actual handover later.
const approveClaim = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return fail(res, 400, 'Invalid claim ID');
    }

    const claim = await Claim.findById(id).populate({ path: 'claimant', select: 'email', populate: { path: 'profile', select: 'fullName phone user' } });

    if (!claim) {
      return fail(res, 404, 'Claim not found');
    }

    if (claim.status !== 'pending') {
      return fail(res, 400, 'Claim is not pending review');
    }

    const item = await Item.findById(claim.item);

    if (!item) {
      return fail(res, 404, 'The claimed post no longer exists');
    }

    const alreadyResolved =
      item.type === 'found'
        ? item.status !== 'found'
        : item.status !== 'missing';

    if (alreadyResolved) {
      return fail(res, 400, 'This post has already been resolved');
    }

    // Prevent approving a second claim for the same item.
    const anotherApprovedClaim = await Claim.findOne({
      item: item._id,
      _id: { $ne: claim._id },
      status: 'approved',
    });

    if (anotherApprovedClaim) {
      return fail(
        res,
        409,
        'Another claim has already been approved for this item'
      );
    }

    const now = new Date();

    // Approve the claim only.
    // Do NOT change item.status here.
    claim.status = 'approved';
    claim.reviewedBy = req.user.userId;
    claim.reviewedAt = now;

    await claim.save();

    // Reject other pending claims on the same item.
    await Claim.updateMany(
      {
        item: item._id,
        _id: { $ne: claim._id },
        status: 'pending',
      },
      {
        status: 'rejected',
        reviewedBy: req.user.userId,
        reviewedAt: now,
      }
    );

    // Notify the owner of the original post.
    try {
      const isFoundReport = item.type === 'lost';

      await Notification.create({
        recipient: item.user,

        title: isFoundReport
          ? 'Your lost item has been found!'
          : 'An ownership claim has been approved!',

        message: isFoundReport
          ? `${claim.claimant?.profile?.fullName || 'A user'} has found your lost item. You can contact them to arrange its return.`
          : `${claim.claimant?.profile?.fullName || 'A user'} has been approved as the owner of the found item.`,

        type: isFoundReport
          ? 'item_found'
          : 'ownership_claim_approved',

        relatedItem: item._id,
        relatedClaim: claim._id,

        senderName: claim.claimant?.profile?.fullName || 'Unknown',
        senderPhone: claim.claimant?.profile?.phone || '',
      });
    } catch (notificationError) {
      console.error(
        'Notification creation error:',
        notificationError.message
      );
    }

    const populated = await populateClaim(
      Claim.findById(claim._id)
    ).lean();

    return res.status(200).json({
      success: true,
      message:
        'Claim approved. Waiting for both parties to confirm the return.',
      claim: serializeAdminClaim(populated),
    });
  } catch (error) {
    console.error('Admin approve claim error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// PATCH /api/admin/claims/:id/reject
const rejectClaim = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return fail(res, 400, 'Invalid claim ID');
    }

    const claim = await Claim.findById(id);

    if (!claim) {
      return fail(res, 404, 'Claim not found');
    }

    if (claim.status !== 'pending') {
      return fail(res, 400, 'Claim is not pending review');
    }

    claim.status = 'rejected';
    claim.reviewedBy = req.user.userId;
    claim.reviewedAt = new Date();

    await claim.save();

    const populated = await populateClaim(
      Claim.findById(claim._id)
    ).lean();

    return res.status(200).json({
      success: true,
      message: 'Claim rejected successfully',
      claim: serializeAdminClaim(populated),
    });
  } catch (error) {
    console.error('Admin reject claim error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

// ===================== DASHBOARD =====================

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const userTypes = { $in: ['student', 'staff'] };

    const [
      totalUsers,
      pendingUsers,
      totalPosts,
      pendingPosts,
      pendingClaims,
      latestUsers,
      latestPosts,
      latestClaims,
    ] = await Promise.all([
      User.countDocuments({
        accountType: userTypes,
      }),

      User.countDocuments({
        accountType: userTypes,
        status: 'pending',
      }),

      Item.countDocuments(),

      Item.countDocuments({
        reviewStatus: 'pending',
      }),

      Claim.countDocuments({
        status: 'pending',
      }),

      User.find({
        accountType: userTypes,
      })
        .select('accountType status createdAt')
        .populate({ path: 'profile', select: 'fullName user' })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Item.find()
        .populate({ path: 'user', select: 'email', populate: { path: 'profile', select: 'fullName user' } })
        .select('title type user createdAt')
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      populateClaim(Claim.find())
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
    ]);

    const activities = [
      ...latestUsers.map((user) => ({
        type: 'user',
        title: `New ${user.accountType} registration`,
        description:
          user.status === 'pending'
            ? `${user.profile?.fullName || 'A user'} is waiting for approval.`
            : `${user.profile?.fullName || 'A user'} registered.`,
        createdAt: user.createdAt,
      })),

      ...latestPosts.map((post) => ({
        type: 'post',
        title: `New ${post.type} item post`,
        description: `"${post.title}" posted by ${
          post.user?.profile?.fullName || 'Unknown'
        }.`,
        createdAt: post.createdAt,
      })),

      ...latestClaims.map((claim) => ({
        type: 'claim',
        title: 'Ownership claim submitted',
        description: `${
          claim.claimant?.profile?.fullName || 'Unknown'
        } claimed "${
          claim.item?.title || 'a deleted item'
        }".`,
        createdAt: claim.createdAt,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      )
      .slice(0, 6);

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        pendingUsers,
        totalPosts,
        pendingPosts,
        pendingClaims,
      },

      activities,
    });
  } catch (error) {
    console.error('Admin stats error:', error.message);
    return fail(res, 500, 'Internal server error');
  }
};

module.exports = {
  getAllPosts,
  approvePost,
  rejectPost,
  deletePost,
  getAllClaims,
  approveClaim,
  rejectClaim,
  getStats,
};
