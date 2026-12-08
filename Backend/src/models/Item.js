const mongoose = require('mongoose');
const {
  CATEGORIES,
  ITEM_TYPES,
  ITEM_STATUSES,
  REVIEW_STATUSES,
} = require('../utils/constants');

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 500 },
    category: { type: String, required: true, enum: CATEGORIES },
    type: { type: String, required: true, enum: ITEM_TYPES },

    // Progress status shown to users: missing (lost) | found / returned (found)
    status: { type: String, required: true, enum: ITEM_STATUSES },

    // Admin moderation: only approved posts are visible to other users
    reviewStatus: { type: String, enum: REVIEW_STATUSES, default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },

    location: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    date: { type: Date, required: true },

    // The image is stored in Cloudinary; MongoDB keeps its delivery URL and public ID.
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },

    // The user who posted the item
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

itemSchema.index({ reviewStatus: 1, createdAt: -1 });
itemSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Item', itemSchema);
