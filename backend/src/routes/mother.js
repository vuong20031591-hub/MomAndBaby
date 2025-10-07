/**
 * Mother Routes
 * Mother profile and pregnancy info endpoints
 */

const express = require('express');
const router = express.Router();
const motherController = require('../controllers/motherController');
const { authenticate, authorize, validateBody, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const pregnancyInfoSchema = Joi.object({
  dueDate: schemas.date,
  conceptionDate: schemas.date.optional(),
});

const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(50).trim().optional(),
  bio: Joi.string().max(200).optional().allow(''),
  avatar: Joi.string().uri().optional().allow(null),
});

// All routes require authentication
router.use(authenticate);

// Routes
router.post(
  '/pregnancy-info',
  authorize('pregnant'),
  validateBody(pregnancyInfoSchema),
  motherController.updatePregnancyInfo
);

router.get('/profile', motherController.getProfile);

router.put(
  '/profile',
  validateBody(updateProfileSchema),
  motherController.updateProfile
);

router.get(
  '/pregnancy-stats',
  authorize('pregnant'),
  motherController.getPregnancyStats
);

module.exports = router;

