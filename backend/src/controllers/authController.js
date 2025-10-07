/**
 * Auth Controller
 * Handle authentication endpoints
 */

const { User } = require('../models');
const { tokenService, smsService } = require('../services');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP to phone number
 * @access  Public
 */
exports.sendOTP = asyncHandler(async (req, res) => {
  const { phone, purpose } = req.body;

  // Get IP address and device ID
  const ipAddress = req.ip || req.connection.remoteAddress;
  const deviceId = req.headers['x-device-id'] || null;

  // Check if user exists (for login)
  if (purpose === 'login') {
    const user = await User.findOne({ phone });
    if (!user) {
      throw new APIError('Phone number not registered', 404);
    }
  }

  // Check if user already exists (for register)
  if (purpose === 'register') {
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      throw new APIError('Phone number already registered', 400);
    }
  }

  // Send OTP
  const result = await smsService.createAndSendOTP(phone, purpose, ipAddress, deviceId);

  res.status(200).json({
    success: true,
    message: 'OTP sent successfully',
    data: {
      sessionId: result.sessionId,
      expiresAt: result.expiresAt,
    },
  });
});

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP
 * @access  Public
 */
exports.verifyOTP = asyncHandler(async (req, res) => {
  const { sessionId, otp } = req.body;

  // Verify OTP
  const result = await smsService.verifyOTP(sessionId, otp);

  res.status(200).json({
    success: true,
    message: 'OTP verified successfully',
    data: result,
  });
});

/**
 * @route   POST /api/auth/resend-otp
 * @desc    Resend OTP
 * @access  Public
 */
exports.resendOTP = asyncHandler(async (req, res) => {
  const { sessionId, phone, purpose } = req.body;

  // Resend OTP (phone and purpose are optional, used if session expired)
  const result = await smsService.resendOTP(sessionId, phone, purpose);

  res.status(200).json({
    success: true,
    message: 'OTP resent successfully',
    data: {
      sessionId: result.sessionId,
      expiresAt: result.expiresAt,
    },
  });
});

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
exports.register = asyncHandler(async (req, res) => {
  const { phone, name, fullName, password, role, sessionId, otp, pregnancyInfo } = req.body;

  // Use fullName if name not provided
  const userName = name || fullName;

  // Verify OTP if provided (for backward compatibility)
  if (otp) {
    const otpResult = await smsService.verifyOTP(sessionId, otp);
    if (otpResult.phone !== phone) {
      throw new APIError('Phone number mismatch', 400);
    }
  }

  // Check if user already exists
  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    throw new APIError('Phone number already registered', 400);
  }

  // Create user
  const user = await User.create({
    phone,
    name: userName,
    password,
    role,
    isVerified: true,
    pregnancyInfo: pregnancyInfo || undefined,
  });

  // Generate tokens
  const deviceInfo = {
    platform: req.body.platform || null,
    deviceId: req.body.deviceId || null,
    deviceName: req.body.deviceName || null,
    appVersion: req.body.appVersion || null,
  };

  const tokens = await tokenService.generateTokens(
    user._id,
    user.role,
    deviceInfo
  );

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
        pregnancyInfo: user.pregnancyInfo || undefined,
      },
      tokens: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    },
  });
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
exports.login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;

  // Find user
  const user = await User.findOne({ phone }).select('+password');

  if (!user) {
    throw new APIError('Invalid credentials', 401);
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new APIError('Invalid credentials', 401);
  }

  // Check if user is active
  if (!user.isActive) {
    throw new APIError('Account is inactive', 401);
  }

  // Generate tokens
  const deviceInfo = {
    platform: req.body.platform || null,
    deviceId: req.body.deviceId || null,
    deviceName: req.body.deviceName || null,
    appVersion: req.body.appVersion || null,
  };

  const tokens = await tokenService.generateTokens(
    user._id,
    user.role,
    deviceInfo
  );

  // Update last login
  user.lastLoginAt = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      ...tokens,
    },
  });
});

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new APIError('Refresh token is required', 400);
  }

  // Refresh token
  const tokens = await tokenService.refreshAccessToken(refreshToken);

  res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: tokens,
  });
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    await tokenService.revokeRefreshToken(refreshToken);
  }

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
});

/**
 * @route   POST /api/auth/social-login
 * @desc    Social login (Google, Apple)
 * @access  Public
 */
exports.socialLogin = asyncHandler(async (req, res) => {
  const { provider, socialId, name, email, avatar } = req.body;

  // Find or create user
  let user = await User.findOne({ socialProvider: provider, socialId });

  if (!user) {
    // Create new user
    user = await User.create({
      phone: `social_${socialId}`, // Temporary phone
      name,
      role: 'pregnant', // Default role
      socialProvider: provider,
      socialId,
      avatar,
      isVerified: true,
    });
  }

  // Generate tokens
  const deviceInfo = {
    platform: req.body.platform || null,
    deviceId: req.body.deviceId || null,
    deviceName: req.body.deviceName || null,
    appVersion: req.body.appVersion || null,
  };

  const tokens = await tokenService.generateTokens(
    user._id,
    user.role,
    deviceInfo
  );

  // Update last login
  user.lastLoginAt = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Social login successful',
    data: {
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      ...tokens,
    },
  });
});

