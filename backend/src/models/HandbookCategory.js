/**
 * HandbookCategory Model
 * Schema cho danh mục cẩm nang
 */

const mongoose = require('mongoose');

const handbookCategorySchema = new mongoose.Schema(
  {
    categoryId: {
      type: String,
      required: [true, 'Category ID is required'],
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    image: {
      type: String,
      required: [true, 'Image is required'],
    },
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    articlesCount: {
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
handbookCategorySchema.index({ categoryId: 1 });
handbookCategorySchema.index({ isActive: 1, order: 1 });

// Virtual for articles
handbookCategorySchema.virtual('articles', {
  ref: 'HandbookArticle',
  localField: 'categoryId',
  foreignField: 'categoryId',
});

const HandbookCategory = mongoose.model('HandbookCategory', handbookCategorySchema);

module.exports = HandbookCategory;

