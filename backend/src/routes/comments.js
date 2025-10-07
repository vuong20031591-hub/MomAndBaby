/**
 * Comments Routes
 * Comment management endpoints
 */

const express = require('express');
const router = express.Router();
const engagementController = require('../controllers/engagementController');
const { authenticate, validateParams, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const commentIdParamsSchema = Joi.object({
  id: schemas.objectId,
});

// All routes require authentication
router.use(authenticate);

// Routes
router.delete('/:id', validateParams(commentIdParamsSchema), engagementController.deleteComment);

module.exports = router;

