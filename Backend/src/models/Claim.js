
const mongoose = require('mongoose');
const { REVIEW_STATUSES } = require('../utils/constants');

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },

    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    proofDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },

    evidenceImage: {
      type: String,
      default: '',
    },

    evidenceImagePublicId: {
      type: String,
      default: '',
    },

    // Admin decision: pending | approved | rejected
    status: {
      type: String,
      enum: REVIEW_STATUSES,
      default: 'pending',
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    // Confirmation by the original post owner
    postOwnerConfirmedAt: {
      type: Date,
      default: null,
    },

    // Confirmation by the person who submitted the claim
    claimantConfirmedAt: {
      type: Date,
      default: null,
    },

    // Set only after both parties confirm
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1, status: 1 });
claimSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Claim', claimSchema);
