/**
 * Notification Model
 * Schema cho notifications
 */

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient ID is required'],
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sender ID is required'],
    },

    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: {
        values: ['like', 'comment', 'share', 'follow', 'family_request', 'family_accepted', 'family_rejected'],
        message: 'Invalid notification type',
      },
    },

    // Reference to related entity
    targetType: {
      type: String,
      enum: {
        values: ['post', 'comment', 'relationship', 'handbookArticle', 'handbookComment', null],
        message: 'Invalid target type',
      },
      default: null,
    },
    targetId: {
      type: mongoose.Schema.Types.Mixed, // Support both ObjectId and String (for articleId)
      default: null,
    },

    content: {
      type: String,
      required: [true, 'Content is required'],
      maxlength: [200, 'Content cannot exceed 200 characters'],
    },

    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ senderId: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;

