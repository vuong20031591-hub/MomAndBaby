/**
 * Admin Authentication Middleware
 * Kiểm tra user có role admin hoặc có quyền admin
 */

const { User } = require('../models');

/**
 * Middleware kiểm tra admin permissions
 * Hiện tại chỉ cho phép role 'pregnant' (có thể mở rộng với admin role riêng)
 */
const requireAdmin = async (req, res, next) => {
  try {
    // Kiểm tra đã authenticate chưa
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // Lấy user từ database
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive',
      });
    }

    // Kiểm tra quyền admin
    if (!user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required. Contact administrator for access.',
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

module.exports = {
  requireAdmin,
};
