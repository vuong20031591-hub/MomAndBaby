/**
 * User Model
 * Schema cho Users (cả Mẹ bầu và Gia đình)
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^0[0-9]{9}$/, 'Please provide a valid Vietnamese phone number'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: {
        values: ['pregnant', 'family'],
        message: 'Role must be either pregnant or family',
      },
    },
    avatar: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      maxlength: [200, 'Bio cannot exceed 200 characters'],
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // Social login
    socialProvider: {
      type: String,
      enum: ['google', 'apple', null],
      default: null,
    },
    socialId: {
      type: String,
      default: null,
    },

    // Pregnancy info (chỉ cho role = "pregnant")
    pregnancyInfo: {
      dueDate: {
        type: Date,
        default: null,
      },
      conceptionDate: {
        type: Date,
        default: null,
      },
      currentWeek: {
        type: Number,
        min: 0,
        max: 42,
        default: null,
      },
      daysRemaining: {
        type: Number,
        min: 0,
        default: null,
      },
      lastUpdated: {
        type: Date,
        default: null,
      },
    },

    // Stats
    stats: {
      postsCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      followersCount: {
        type: Number,
        default: 0,
        min: 0,
      },
      followingCount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
userSchema.index({ phone: 1 }, { unique: true });
userSchema.index({ socialId: 1 }, { sparse: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash if password is modified
  if (!this.isModified('password')) return next();

  // Don't hash if password is null (social login)
  if (!this.password) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to calculate pregnancy stats
userSchema.methods.calculatePregnancyStats = function () {
  if (this.role !== 'pregnant' || !this.pregnancyInfo.dueDate) {
    return null;
  }

  const now = new Date();
  const dueDate = new Date(this.pregnancyInfo.dueDate);
  const conceptionDate = this.pregnancyInfo.conceptionDate
    ? new Date(this.pregnancyInfo.conceptionDate)
    : new Date(dueDate.getTime() - 280 * 24 * 60 * 60 * 1000); // 280 days before due date

  // Calculate days remaining
  const daysRemaining = Math.max(
    0,
    Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))
  );

  // Calculate current week
  const daysSinceConception = Math.floor(
    (now - conceptionDate) / (1000 * 60 * 60 * 24)
  );
  const currentWeek = Math.min(42, Math.max(0, Math.floor(daysSinceConception / 7)));

  return {
    currentWeek,
    daysRemaining,
    conceptionDate,
  };
};

// Virtual for full profile
userSchema.virtual('profile').get(function () {
  return {
    id: this._id,
    phone: this.phone,
    name: this.name,
    role: this.role,
    avatar: this.avatar,
    bio: this.bio,
    isVerified: this.isVerified,
    stats: this.stats,
    ...(this.role === 'pregnant' && { pregnancyInfo: this.pregnancyInfo }),
  };
});

const User = mongoose.model('User', userSchema);

module.exports = User;

