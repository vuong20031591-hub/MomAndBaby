/**
 * Middlewares Index
 * Export tất cả middlewares
 */

const { authenticate, authorize, optionalAuth } = require('./auth');
const { validateBody, validateQuery, validateParams, schemas } = require('./validation');
const { APIError, errorHandler, asyncHandler } = require('./errorHandler');
const { apiLimiter, authLimiter, otpLimiter, createPostLimiter } = require('./rateLimiter');
const { uploadPostImages } = require('./upload');

module.exports = {
  // Auth
  authenticate,
  authorize,
  optionalAuth,

  // Validation
  validateBody,
  validateQuery,
  validateParams,
  schemas,

  // Error handling
  APIError,
  errorHandler,
  asyncHandler,

  // Rate limiting
  apiLimiter,
  authLimiter,
  otpLimiter,
  createPostLimiter,

  // Upload
  uploadPostImages,
};

