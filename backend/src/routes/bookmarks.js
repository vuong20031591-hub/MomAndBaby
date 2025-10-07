/**
 * Bookmarks Routes
 * Bookmark management endpoints
 */

const express = require('express');
const router = express.Router();
const engagementController = require('../controllers/engagementController');
const { authenticate, validateQuery, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const getBookmarksQuerySchema = Joi.object({
  page: schemas.page,
  limit: schemas.limit,
  collectionName: Joi.string().max(50).optional(),
});

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', validateQuery(getBookmarksQuerySchema), engagementController.getBookmarks);

module.exports = router;

