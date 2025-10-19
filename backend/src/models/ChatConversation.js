/**
 * ChatConversation Model
 * Schema cho conversations của AI Assistant
 */

const mongoose = require('mongoose');

const chatConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    title: {
      type: String,
      default: 'Trò chuyện mới',
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    messageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      pregnancyWeek: {
        type: Number,
        min: 0,
        max: 42,
        default: null,
      },
      userRole: {
        type: String,
        enum: ['pregnant', 'family'],
        default: null,
      },
      topics: {
        type: [String],
        default: [],
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
chatConversationSchema.index({ userId: 1, isActive: 1 });
chatConversationSchema.index({ userId: 1, lastMessageAt: -1 });

// Virtual for messages
chatConversationSchema.virtual('messages', {
  ref: 'ChatMessage',
  localField: '_id',
  foreignField: 'conversationId',
});

// Method to update last message timestamp
chatConversationSchema.methods.updateLastMessage = async function () {
  this.lastMessageAt = new Date();
  await this.save();
};

// Method to increment message count
chatConversationSchema.methods.incrementMessageCount = async function () {
  this.messageCount += 1;
  await this.save();
};

// Method to auto-generate title from first message
chatConversationSchema.methods.generateTitle = function (firstMessage) {
  // Take first 50 characters of first message as title
  if (firstMessage && firstMessage.length > 0) {
    this.title = firstMessage.substring(0, 50) + (firstMessage.length > 50 ? '...' : '');
  }
};

const ChatConversation = mongoose.model('ChatConversation', chatConversationSchema);

module.exports = ChatConversation;
