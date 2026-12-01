const mongoose = require('mongoose');
const { REVIEW_STATUSES } = require('../utils/constants');

const claimSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // The optional note written in the cart
    proofDescription: { type: String, default: '', trim: true, maxlength: 300 },

    // Optional photo that supports the claim (e.g. proof of ownership, or a photo of the item the finder has)
    evidenceImage: { type: String, default: '' },

    status: { type: String, enum: REVIEW_STATUSES, default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1, status: 1 });
claimSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Claim', claimSchema);
