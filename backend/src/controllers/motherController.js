/**
 * Mother Controller
 * Handle mother profile and pregnancy info endpoints
 */

const { User } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

/**
 * @route   POST /api/mother/pregnancy-info
 * @desc    Update pregnancy information
 * @access  Private (pregnant only)
 */
exports.updatePregnancyInfo = asyncHandler(async (req, res) => {
  const { dueDate, conceptionDate } = req.body;

  // Get user
  const user = await User.findById(req.userId);

  if (!user) {
    throw new APIError('User not found', 404);
  }

  if (user.role !== 'pregnant') {
    throw new APIError('Only pregnant users can update pregnancy info', 403);
  }

  // Update pregnancy info
  user.pregnancyInfo.dueDate = dueDate;
  user.pregnancyInfo.conceptionDate = conceptionDate;

  // Calculate stats
  const stats = user.calculatePregnancyStats();
  if (stats) {
    user.pregnancyInfo.currentWeek = stats.currentWeek;
    user.pregnancyInfo.daysRemaining = stats.daysRemaining;
    user.pregnancyInfo.lastUpdated = new Date();
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Pregnancy info updated successfully',
    data: {
      pregnancyInfo: user.pregnancyInfo,
    },
  });
});

/**
 * @route   GET /api/mother/profile
 * @desc    Get mother profile
 * @access  Private
 */
exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    throw new APIError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      user: user.profile,
    },
  });
});

/**
 * @route   PUT /api/mother/profile
 * @desc    Update mother profile
 * @access  Private
 */
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, avatar } = req.body;

  const user = await User.findById(req.userId);

  if (!user) {
    throw new APIError('User not found', 404);
  }

  // Update fields
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user.profile,
    },
  });
});

/**
 * @route   GET /api/mother/pregnancy-stats
 * @desc    Get pregnancy statistics
 * @access  Private (pregnant only)
 */
exports.getPregnancyStats = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    throw new APIError('User not found', 404);
  }

  if (user.role !== 'pregnant') {
    throw new APIError('Only pregnant users can view pregnancy stats', 403);
  }

  // Calculate current stats
  const stats = user.calculatePregnancyStats();

  // If pregnancy info not set, return null data with success status
  if (!stats) {
    return res.status(200).json({
      success: true,
      message: 'Pregnancy info not set yet',
      data: null,
    });
  }

  // Update stats in database
  user.pregnancyInfo.currentWeek = stats.currentWeek;
  user.pregnancyInfo.daysRemaining = stats.daysRemaining;
  user.pregnancyInfo.lastUpdated = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    data: {
      pregnancyInfo: user.pregnancyInfo,
      stats: {
        currentWeek: stats.currentWeek,
        daysRemaining: stats.daysRemaining,
        trimester: Math.ceil(stats.currentWeek / 13),
        percentComplete: Math.min(100, ((stats.currentWeek / 40) * 100).toFixed(1)),
      },
    },
  });
});

