/**
 * HandbookComment Model
 * Schema cho comments trên handbook articles
 */

const mongoose = require('mongoose');

const handbookCommentSchema = new mongoose.Schema(
  {
    articleId: {
      type: String,
      required: [true, 'Article ID is required'],
      trim: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author ID is required'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },

    // Reply structure
    parentCommentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HandbookComment',
      default: null,
    },
    replyToUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Engagement
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    repliesCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
handbookCommentSchema.index({ articleId: 1, createdAt: 1 });
handbookCommentSchema.index({ authorId: 1 });
handbookCommentSchema.index({ parentCommentId: 1 });

const HandbookComment = mongoose.model('HandbookComment', handbookCommentSchema);

module.exports = HandbookComment;

