/**
 * Post Model
 * Schema cho bài viết trong Community Feed
 */

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author ID is required'],
    },
    content: {
      type: String,
      required: false,
      trim: true,
      maxlength: [5000, 'Content cannot exceed 5000 characters'],
      default: '',
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: function (v) {
          return v.length <= 10;
        },
        message: 'Cannot upload more than 10 images',
      },
    },

    // Engagement counters (denormalized for performance)
    engagement: {
      likesCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      commentsCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      sharesCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      bookmarksCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      viewsCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      impressionsCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      engagementRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
    },

    // Privacy & Visibility
    visibility: {
      type: String,
      enum: {
        values: ['public', 'family', 'private'],
        message: 'Visibility must be public, family, or private',
      },
      default: 'public',
    },
    allowComments: {
      type: Boolean,
      default: true,
    },

    // Tags & Categories
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (v) {
          return v.length <= 10;
        },
        message: 'Cannot have more than 10 tags',
      },
    },
    category: {
      type: String,
      enum: {
        values: ['pregnancy_tips', 'baby_care', 'health', 'general', null],
        message: 'Invalid category',
      },
      default: 'general',
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isReported: {
      type: Boolean,
      default: false,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },

    // Metadata
    editedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
postSchema.index({ authorId: 1, createdAt: -1 });
postSchema.index({ visibility: 1, createdAt: -1 });
postSchema.index({ category: 1 });
postSchema.index({ tags: 1 });
postSchema.index({ isActive: 1, createdAt: -1 });

// Virtual for author details
postSchema.virtual('author', {
  ref: 'User',
  localField: 'authorId',
  foreignField: '_id',
  justOne: true,
});

// Method to calculate engagement rate
postSchema.methods.calculateEngagementRate = function () {
  if (this.engagement.viewsCount === 0) return 0;

  const totalEngagement =
    this.engagement.likesCount +
    this.engagement.commentsCount +
    this.engagement.sharesCount;

  return ((totalEngagement / this.engagement.viewsCount) * 100).toFixed(2);
};

// Pre-save hook to validate content or images
postSchema.pre('save', function (next) {
  // Must have at least content or images
  if (!this.content && (!this.images || this.images.length === 0)) {
    return next(new Error('Post must have either content or at least one image'));
  }
  
  // Update engagement rate if modified
  if (this.isModified('engagement')) {
    this.engagement.engagementRate = this.calculateEngagementRate();
  }
  next();
});

const Post = mongoose.model('Post', postSchema);

module.exports = Post;

