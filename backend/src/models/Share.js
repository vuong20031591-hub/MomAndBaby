/**
 * Share Model
 * Schema cho shares của posts
 */

const mongoose = require('mongoose');

const shareSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Post ID is required'],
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
shareSchema.index({ userId: 1, postId: 1 });
shareSchema.index({ postId: 1 });
shareSchema.index({ userId: 1, createdAt: -1 });

const Share = mongoose.model('Share', shareSchema);

module.exports = Share;

