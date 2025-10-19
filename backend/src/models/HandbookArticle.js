/**
 * HandbookArticle Model
 * Schema cho bài viết cẩm nang
 */

const mongoose = require('mongoose');

const contentBlockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['heading', 'paragraph', 'image', 'list', 'quote'],
    },
    content: {
      type: String,
      required: true,
    },
    level: {
      type: Number,
      min: 1,
      max: 3,
      default: 1,
    },
  },
  { _id: false }
);

const handbookArticleSchema = new mongoose.Schema(
  {
    articleId: {
      type: String,
      required: [true, 'Article ID is required'],
      unique: true,
      trim: true,
    },
    categoryId: {
      type: String,
      required: [true, 'Category ID is required'],
      trim: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // System articles don't have author
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: [160, 'Meta description cannot exceed 160 characters'],
    },
    focusKeyword: {
      type: String,
      trim: true,
      maxlength: [100, 'Focus keyword cannot exceed 100 characters'],
    },
    thumbnail: {
      type: String,
      required: [true, 'Thumbnail is required'],
    },
    
    // Full article content
    contents: {
      type: [contentBlockSchema],
      default: [],
    },
    
    // Metadata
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
    references: {
      type: [String],
      default: [],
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
      viewsCount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    // Legacy fields (for backward compatibility)
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    comments: {
      type: Number,
      default: 0,
      min: 0,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Settings
    allowComments: {
      type: Boolean,
      default: true,
    },

    // Status
    isPublished: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    
    // SEO
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
handbookArticleSchema.index({ articleId: 1 });
handbookArticleSchema.index({ categoryId: 1, order: 1 });
handbookArticleSchema.index({ isPublished: 1 });
handbookArticleSchema.index({ tags: 1 });
handbookArticleSchema.index({ slug: 1 });

// Generate slug from title
handbookArticleSchema.pre('save', function (next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
  next();
});

// Method to increment views
handbookArticleSchema.methods.incrementViews = async function () {
  this.views += 1;
  await this.save();
};

const HandbookArticle = mongoose.model('HandbookArticle', handbookArticleSchema);

module.exports = HandbookArticle;

