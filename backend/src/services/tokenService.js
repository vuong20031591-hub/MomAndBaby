/**
 * Token Service
 * JWT token generation and verification
 */

const jwt = require('jsonwebtoken');
const { RefreshToken } = require('../models');

class TokenService {
  /**
   * Generate access token
   * @param {Object} payload - { userId, role }
   * @returns {String} JWT access token
   */
  generateAccessToken(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });
  }

  /**
   * Generate refresh token
   * @param {Object} payload - { userId }
   * @returns {String} JWT refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });
  }

  /**
   * Generate both access and refresh tokens
   * @param {String} userId - User ID
   * @param {String} role - User role
   * @param {Object} deviceInfo - Device information
   * @returns {Object} { accessToken, refreshToken }
   */
  async generateTokens(userId, role, deviceInfo = {}) {
    const accessToken = this.generateAccessToken({ userId, role });
    const refreshToken = this.generateRefreshToken({ userId });

    // Save refresh token to database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await RefreshToken.create({
      userId,
      token: refreshToken,
      deviceInfo,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  /**
   * Verify access token
   * @param {String} token - JWT access token
   * @returns {Object} Decoded payload
   */
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  /**
   * Verify refresh token
   * @param {String} token - JWT refresh token
   * @returns {Object} Decoded payload
   */
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  /**
   * Refresh access token
   * @param {String} refreshToken - Refresh token
   * @returns {Object} { accessToken, refreshToken }
   */
  async refreshAccessToken(refreshToken) {
    // Verify refresh token
    const decoded = this.verifyRefreshToken(refreshToken);

    // Check if refresh token exists in database
    const tokenDoc = await RefreshToken.findOne({
      token: refreshToken,
      userId: decoded.userId,
      isRevoked: false,
    });

    if (!tokenDoc) {
      throw new Error('Refresh token not found or revoked');
    }

    // Check if expired
    if (new Date() > tokenDoc.expiresAt) {
      throw new Error('Refresh token expired');
    }

    // Get user to get role
    const User = require('../models/User');
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }

    // Generate new tokens
    const newAccessToken = this.generateAccessToken({
      userId: user._id,
      role: user.role,
    });

    // Update last used
    tokenDoc.lastUsedAt = new Date();
    await tokenDoc.save();

    return { accessToken: newAccessToken, refreshToken };
  }

  /**
   * Revoke refresh token
   * @param {String} refreshToken - Refresh token to revoke
   */
  async revokeRefreshToken(refreshToken) {
    await RefreshToken.updateOne(
      { token: refreshToken },
      { isRevoked: true }
    );
  }

  /**
   * Revoke all refresh tokens for a user
   * @param {String} userId - User ID
   */
  async revokeAllUserTokens(userId) {
    await RefreshToken.updateMany({ userId }, { isRevoked: true });
  }
}

module.exports = new TokenService();

