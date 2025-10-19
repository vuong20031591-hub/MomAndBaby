/**
 * PostReport Model
 * Schema cho báo cáo bài viết vi phạm
 */

const mongoose = require('mongoose');

const postReportSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Post ID is required'],
      index: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter ID is required'],
      index: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      enum: {
        values: ['spam', 'inappropriate', 'harassment', 'misinformation', 'other'],
        message: 'Invalid report reason',
      },
    },
    details: {
      type: String,
      maxlength: [500, 'Details cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'reviewing', 'resolved', 'dismissed'],
        message: 'Invalid status',
      },
      default: 'pending',
      index: true,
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
    reviewNotes: {
      type: String,
      maxlength: [1000, 'Review notes cannot exceed 1000 characters'],
      default: '',
    },
    action: {
      type: String,
      enum: ['none', 'warning', 'content_removed', 'user_suspended'],
      default: 'none',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
postReportSchema.index({ postId: 1, reportedBy: 1 }, { unique: true }); // One report per user per post
postReportSchema.index({ status: 1, createdAt: -1 }); // For admin review queue
postReportSchema.index({ reportedBy: 1, createdAt: -1 }); // User's report history

const PostReport = mongoose.model('PostReport', postReportSchema);

module.exports = PostReport;
