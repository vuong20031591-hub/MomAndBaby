/**
 * OTP Session Model
 * Schema cho OTP verification sessions
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

const otpSessionSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^0[0-9]{9}$/, 'Please provide a valid Vietnamese phone number'],
    },
    otp: {
      type: String,
      required: [true, 'OTP is required'],
    },
    sessionId: {
      type: String,
      required: [true, 'Session ID is required'],
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      enum: {
        values: ['register', 'login', 'reset_password'],
        message: 'Purpose must be register, login, or reset_password',
      },
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
      max: 5, // Max 5 attempts
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
    lastAttemptAt: {
      type: Date,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    deviceId: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiration date is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
otpSessionSchema.index({ sessionId: 1 }, { unique: true });
otpSessionSchema.index({ phone: 1 });
otpSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Hash OTP before saving
otpSessionSchema.pre('save', function (next) {
  if (!this.isModified('otp')) return next();

  // Hash OTP with SHA256
  this.otp = crypto.createHash('sha256').update(this.otp).digest('hex');
  next();
});

// Method to verify OTP
otpSessionSchema.methods.verifyOTP = function (candidateOTP) {
  const hashedOTP = crypto
    .createHash('sha256')
    .update(candidateOTP)
    .digest('hex');
  return this.otp === hashedOTP;
};

// Method to check if OTP is expired
otpSessionSchema.methods.isExpired = function () {
  return new Date() > this.expiresAt;
};

// Method to check if max attempts reached
otpSessionSchema.methods.isMaxAttemptsReached = function () {
  return this.attempts >= 5; // Max 5 attempts
};

// Method to check if session is locked
otpSessionSchema.methods.isSessionLocked = function () {
  if (!this.isLocked) return false;
  if (!this.lockedUntil) return false;

  // Check if lock expired
  if (new Date() > this.lockedUntil) {
    this.isLocked = false;
    this.lockedUntil = null;
    this.attempts = 0;
    return false;
  }

  return true;
};

// Method to lock session
otpSessionSchema.methods.lockSession = function () {
  this.isLocked = true;
  this.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // Lock for 30 minutes
};

// Static method to create new OTP session
otpSessionSchema.statics.createSession = async function (phone, otp, purpose, ipAddress = null, deviceId = null) {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 1000); // 60 seconds (1 minute)

  const session = await this.create({
    phone,
    otp,
    sessionId,
    purpose,
    expiresAt,
    ipAddress,
    deviceId,
  });

  return session;
};

const OTPSession = mongoose.model('OTPSession', otpSessionSchema);

module.exports = OTPSession;

