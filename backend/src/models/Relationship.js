/**
 * Relationship Model
 * Schema cho quan hệ giữa Mẹ bầu và Gia đình
 */

const mongoose = require('mongoose');

const relationshipSchema = new mongoose.Schema(
  {
    motherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Mother ID is required'],
    },
    familyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Family ID is required'],
    },
    relationType: {
      type: String,
      required: [true, 'Relation type is required'],
      enum: {
        values: ['husband', 'parent', 'sibling', 'other'],
        message: 'Relation type must be husband, parent, sibling, or other',
      },
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['pending', 'accepted', 'rejected'],
        message: 'Status must be pending, accepted, or rejected',
      },
      default: 'pending',
    },

    // Request info
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    respondedAt: {
      type: Date,
      default: null,
    },

    // Permissions (future feature)
    permissions: {
      canViewPregnancyInfo: {
        type: Boolean,
        default: true,
      },
      canComment: {
        type: Boolean,
        default: true,
      },
      canShare: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
relationshipSchema.index({ motherId: 1, familyId: 1 }, { unique: true });
relationshipSchema.index({ motherId: 1 });
relationshipSchema.index({ familyId: 1 });
relationshipSchema.index({ status: 1 });

// Validate that mother is pregnant and family is family role
relationshipSchema.pre('save', async function (next) {
  if (this.isNew) {
    const User = mongoose.model('User');

    const mother = await User.findById(this.motherId);
    const family = await User.findById(this.familyId);

    if (!mother || mother.role !== 'pregnant') {
      return next(new Error('Mother must have pregnant role'));
    }

    if (!family || family.role !== 'family') {
      return next(new Error('Family member must have family role'));
    }
  }

  next();
});

const Relationship = mongoose.model('Relationship', relationshipSchema);

module.exports = Relationship;

