/**
 * Auth Routes
 * Authentication endpoints
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateBody, schemas, authenticate } = require('../middlewares');
const { otpLimiter, authLimiter } = require('../middlewares/rateLimiter');
const Joi = require('joi');

// Validation schemas
const sendOTPSchema = Joi.object({
  phone: schemas.phone,
  purpose: Joi.string().valid('register', 'login', 'reset_password').required(),
});

const verifyOTPSchema = Joi.object({
  sessionId: schemas.sessionId,
  otp: schemas.otp,
});

const resendOTPSchema = Joi.object({
  sessionId: schemas.sessionId,
  phone: schemas.phone.optional(),
  purpose: Joi.string().valid('register', 'login', 'reset_password').optional(),
});

const registerSchema = Joi.object({
  phone: schemas.phone,
  name: schemas.name.optional(),
  fullName: Joi.string().min(2).max(100).optional(),
  password: schemas.password,
  role: schemas.role,
  sessionId: schemas.sessionId,
  otp: schemas.otp.optional(),
  pregnancyInfo: Joi.object({
    dueDate: Joi.date().optional(),
    currentWeek: Joi.number().min(1).max(42).optional(),
    babyName: Joi.string().allow('').optional(),
  }).optional(),
  // Device info (optional)
  platform: Joi.string().valid('ios', 'android', 'web').optional(),
  deviceId: Joi.string().optional(),
  deviceName: Joi.string().optional(),
  appVersion: Joi.string().optional(),
}).or('name', 'fullName'); // At least one of name or fullName required

const loginSchema = Joi.object({
  phone: schemas.phone,
  password: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
    'any.required': 'Mật khẩu là bắt buộc',
  }), // Don't validate format on login, only check if correct
  expectedRole: schemas.role.optional(), // Role validation (optional)
  // Device info (optional)
  platform: Joi.string().valid('ios', 'android', 'web').optional(),
  deviceId: Joi.string().optional(),
  deviceName: Joi.string().optional(),
  appVersion: Joi.string().optional(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const logoutSchema = Joi.object({
  refreshToken: Joi.string().optional(),
});

const socialLoginSchema = Joi.object({
  provider: Joi.string().valid('google', 'apple').required(),
  socialId: Joi.string().required(),
  name: Joi.string().required(),
  email: Joi.string().email().optional(),
  avatar: Joi.string().uri().optional(),
  role: schemas.role.optional(), // Add role field
  // Device info (optional)
  platform: Joi.string().valid('ios', 'android', 'web').optional(),
  deviceId: Joi.string().optional(),
  deviceName: Joi.string().optional(),
  appVersion: Joi.string().optional(),
});

const completeSocialLoginSchema = Joi.object({
  socialId: Joi.string().required(),
  provider: Joi.string().valid('google', 'apple').required(),
  phone: schemas.phone,
  sessionId: Joi.string().required(),
  otp: Joi.string().length(6).required(),
  // Device info (optional)
  platform: Joi.string().valid('ios', 'android', 'web').optional(),
  deviceId: Joi.string().optional(),
  deviceName: Joi.string().optional(),
  appVersion: Joi.string().optional(),
});

// Routes
router.post(
  '/send-otp',
  otpLimiter,
  validateBody(sendOTPSchema),
  authController.sendOTP
);

router.post(
  '/verify-otp',
  authLimiter,
  validateBody(verifyOTPSchema),
  authController.verifyOTP
);

router.post(
  '/resend-otp',
  otpLimiter,
  validateBody(resendOTPSchema),
  authController.resendOTP
);

router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  authController.login
);

router.post(
  '/refresh-token',
  validateBody(refreshTokenSchema),
  authController.refreshToken
);

router.post(
  '/logout',
  authenticate,
  validateBody(logoutSchema),
  authController.logout
);

router.post(
  '/social-login',
  authLimiter,
  validateBody(socialLoginSchema),
  authController.socialLogin
);

router.post(
  '/complete-social-login',
  authLimiter,
  validateBody(completeSocialLoginSchema),
  authController.completeSocialLogin
);

// Get current user info
router.get(
  '/me',
  authenticate,
  authController.getMe
);

// Update profile
const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  email: Joi.string().email().optional().allow(null, ''),
  bio: Joi.string().max(200).optional().allow(''),
  avatar: Joi.string().uri().optional().allow(null, ''),
  dueDate: Joi.date().optional().allow(null),
});

router.put(
  '/profile',
  authenticate,
  validateBody(updateProfileSchema),
  authController.updateProfile
);

// Upload avatar
const uploadAvatar = require('../middlewares/uploadAvatar');
router.post(
  '/upload-avatar',
  authenticate,
  uploadAvatar,
  authController.uploadAvatar
);

// Change password
const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
    'any.required': 'Vui lòng nhập mật khẩu hiện tại',
  }),
  newPassword: schemas.password,
});

router.put(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  authController.changePassword
);

const deleteAccountSchema = Joi.object({
  password: Joi.string().min(6).optional().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
  }), // Optional for social login users, no strict format check
});

router.delete(
  '/account',
  authenticate,
  validateBody(deleteAccountSchema),
  authController.deleteAccount
);

module.exports = router;

