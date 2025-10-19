/**
 * ChatMessage Model
 * Schema cho messages trong conversations
 */

const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatConversation',
      required: [true, 'Conversation ID is required'],
      index: true,
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: {
        values: ['user', 'assistant', 'system'],
        message: 'Role must be user, assistant, or system',
      },
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      maxlength: [10000, 'Content cannot exceed 10000 characters'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      tokenCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      processingTime: {
        type: Number,
        default: 0,
        min: 0,
      },
      model: {
        type: String,
        default: 'gpt-4o-mini',
      },
      rating: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },
      isHelpful: {
        type: Boolean,
        default: null,
      },
    },
    attachments: [
      {
        type: {
          type: String,
          enum: ['image', 'document'],
        },
        url: {
          type: String,
        },
        filename: {
          type: String,
        },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
chatMessageSchema.index({ conversationId: 1, timestamp: 1 });
chatMessageSchema.index({ conversationId: 1, role: 1 });

// Method to rate message
chatMessageSchema.methods.rateMessage = async function (rating, isHelpful) {
  if (rating !== undefined) {
    this.metadata.rating = rating;
  }
  if (isHelpful !== undefined) {
    this.metadata.isHelpful = isHelpful;
  }
  await this.save();
};

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

module.exports = ChatMessage;
