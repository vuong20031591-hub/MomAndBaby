/**
 * Like Model
 * Schema cho likes trên posts và comments
 */

const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    targetType: {
      type: String,
      required: [true, 'Target type is required'],
      enum: {
        values: ['post', 'comment'],
        message: 'Target type must be post or comment',
      },
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Target ID is required'],
      refPath: 'targetType',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
likeSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });
likeSchema.index({ targetType: 1, targetId: 1 });
likeSchema.index({ userId: 1 });

const Like = mongoose.model('Like', likeSchema);

module.exports = Like;

