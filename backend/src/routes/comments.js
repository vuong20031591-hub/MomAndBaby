/**
 * Comments Routes
 * Comment management endpoints
 */

const express = require('express');
const router = express.Router();
const engagementController = require('../controllers/engagementController');
const { authenticate, optionalAuth, validateParams, validateBody, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const commentIdParamsSchema = Joi.object({
  id: schemas.objectId,
});

const editCommentSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

// Edit comment
router.put(
  '/:id',
  authenticate,
  validateParams(commentIdParamsSchema),
  validateBody(editCommentSchema),
  engagementController.editComment
);

// Delete comment
router.delete(
  '/:id',
  authenticate,
  validateParams(commentIdParamsSchema),
  engagementController.deleteComment
);

// Get comment replies
router.get(
  '/:id/replies',
  optionalAuth,
  validateParams(commentIdParamsSchema),
  engagementController.getCommentReplies
);

// Like comment
router.post(
  '/:id/like',
  authenticate,
  validateParams(commentIdParamsSchema),
  engagementController.likeComment
);

// Unlike comment
router.delete(
  '/:id/like',
  authenticate,
  validateParams(commentIdParamsSchema),
  engagementController.unlikeComment
);

// Get comment likes
router.get(
  '/:id/likes',
  optionalAuth,
  validateParams(commentIdParamsSchema),
  engagementController.getCommentLikes
);

module.exports = router;

