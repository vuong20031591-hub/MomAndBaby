/**
 * Validation Middleware
 * Validate request data with Joi
 */

const Joi = require('joi');

/**
 * Validate request body
 * @param {Object} schema - Joi schema
 */
const validateBody = schema => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all errors
      stripUnknown: true, // Remove unknown fields
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      // Log validation errors for debugging
      console.error('[Validation Error]', {
        endpoint: req.path,
        errors,
        body: req.body,
      });

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors,
      });
    }

    // Replace req.body with validated value
    req.body = value;
    next();
  };
};

/**
 * Validate request query
 * @param {Object} schema - Joi schema
 */
const validateQuery = schema => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors,
      });
    }

    req.query = value;
    next();
  };
};

/**
 * Validate request params
 * @param {Object} schema - Joi schema
 */
const validateParams = schema => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors,
      });
    }

    req.params = value;
    next();
  };
};

// Common validation schemas
const schemas = {
  // Phone number (Vietnamese format)
  phone: Joi.string()
    .pattern(/^0[0-9]{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Phone number must be 10 digits starting with 0',
      'any.required': 'Phone number is required',
    }),

  // Password: 8+ chars, at least 1 uppercase, at least 1 digit, exactly 1 special char
  password: Joi.string()
    .min(8)
    .max(50)
    .pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]*$/)
    .custom((value, helpers) => {
      // Count special characters
      const specialChars = value.match(/[!@#$%^&*(),.?":{}|<>]/g);
      if (!specialChars || specialChars.length !== 1) {
        return helpers.error('password.specialChar');
      }
      return value;
    })
    .required()
    .messages({
      'string.min': 'Mật khẩu phải có ít nhất 8 ký tự',
      'string.max': 'Mật khẩu không được vượt quá 50 ký tự',
      'string.pattern.base': 'Mật khẩu phải có ít nhất 1 chữ in hoa, 1 chữ số và 1 ký tự đặc biệt',
      'password.specialChar': 'Mật khẩu phải có đúng 1 ký tự đặc biệt',
      'any.required': 'Mật khẩu là bắt buộc',
    }),

  // Name
  name: Joi.string().min(2).max(50).trim().required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 50 characters',
    'any.required': 'Name is required',
  }),

  // Role
  role: Joi.string().valid('pregnant', 'family').required().messages({
    'any.only': 'Role must be either pregnant or family',
    'any.required': 'Role is required',
  }),

  // OTP
  otp: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required()
    .messages({
      'string.pattern.base': 'OTP must be 6 digits',
      'any.required': 'OTP is required',
    }),

  // Session ID
  sessionId: Joi.string().required().messages({
    'any.required': 'Session ID is required',
  }),

  // MongoDB ObjectId
  objectId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Invalid ID format',
      'any.required': 'ID is required',
    }),

  // Date
  date: Joi.date().iso().required().messages({
    'date.format': 'Date must be in ISO format',
    'any.required': 'Date is required',
  }),

  // Pagination
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
};

module.exports = {
  validateBody,
  validateQuery,
  validateParams,
  schemas,
};

