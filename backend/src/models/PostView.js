/**
 * PostView Model
 * Schema cho tracking views của posts
 */

const mongoose = require('mongoose');

const postViewSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Post ID is required'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null for anonymous views
    },

    // View details
    viewType: {
      type: String,
      enum: {
        values: ['feed', 'profile', 'detail', 'share'],
        message: 'View type must be feed, profile, detail, or share',
      },
      default: 'feed',
    },

    // Device & Location (optional)
    deviceInfo: {
      platform: {
        type: String,
        enum: ['ios', 'android', 'web', null],
        default: null,
      },
      deviceId: {
        type: String,
        default: null,
      },
      userAgent: {
        type: String,
        default: null,
      },
    },

    // Session tracking
    sessionId: {
      type: String,
      default: null,
    },

    // Time tracking
    viewDuration: {
      type: Number, // Seconds
      default: 0,
      min: 0,
    },
    scrollDepth: {
      type: Number, // Percentage (0-100)
      default: 0,
      min: 0,
      max: 100,
    },

    // Engagement
    didLike: {
      type: Boolean,
      default: false,
    },
    didComment: {
      type: Boolean,
      default: false,
    },
    didShare: {
      type: Boolean,
      default: false,
    },
    didBookmark: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
postViewSchema.index(
  { postId: 1, userId: 1 },
  {
    unique: true,
    partialFilterExpression: { userId: { $ne: null } },
  }
);
postViewSchema.index({ postId: 1, createdAt: -1 });
postViewSchema.index({ userId: 1, createdAt: -1 });
postViewSchema.index({ postId: 1, viewType: 1 });
postViewSchema.index({ createdAt: 1 });

const PostView = mongoose.model('PostView', postViewSchema);

module.exports = PostView;

