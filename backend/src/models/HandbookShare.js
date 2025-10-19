/**
 * HandbookShare Model
 * Schema cho shares của handbook articles
 */

const mongoose = require('mongoose');

const handbookShareSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    articleId: {
      type: String,
      required: [true, 'Article ID is required'],
      trim: true,
    },
    shareType: {
      type: String,
      enum: {
        values: ['repost', 'quote', 'external'],
        message: 'Share type must be repost, quote, or external',
      },
      default: 'repost',
    },

    // Quote share (share kèm comment)
    quoteContent: {
      type: String,
      maxlength: [500, 'Quote content cannot exceed 500 characters'],
      default: null,
    },

    // External share
    platform: {
      type: String,
      enum: {
        values: ['facebook', 'zalo', 'messenger', null],
        message: 'Invalid platform',
      },
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
handbookShareSchema.index({ userId: 1, articleId: 1 });
handbookShareSchema.index({ articleId: 1 });
handbookShareSchema.index({ userId: 1, createdAt: -1 });

const HandbookShare = mongoose.model('HandbookShare', handbookShareSchema);

module.exports = HandbookShare;

