/**
 * Posts Routes
 * Posts CRUD endpoints
 */

const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const engagementController = require('../controllers/engagementController');
const {
  authenticate,
  optionalAuth,
  validateBody,
  validateQuery,
  validateParams,
  schemas,
} = require('../middlewares');
const { createPostLimiter } = require('../middlewares/rateLimiter');
const Joi = require('joi');

// Validation schemas
const createPostSchema = Joi.object({
  content: Joi.string().required().max(5000),
  images: Joi.array().items(Joi.string().uri()).max(10).optional(),
  visibility: Joi.string().valid('public', 'family', 'private').optional(),
  allowComments: Joi.boolean().optional(),
  tags: Joi.array().items(Joi.string()).max(10).optional(),
  category: Joi.string().valid('pregnancy_tips', 'baby_care', 'health', 'general').optional(),
});

const updatePostSchema = Joi.object({
  content: Joi.string().max(5000).optional(),
  images: Joi.array().items(Joi.string().uri()).max(10).optional(),
  visibility: Joi.string().valid('public', 'family', 'private').optional(),
  allowComments: Joi.boolean().optional(),
  tags: Joi.array().items(Joi.string()).max(10).optional(),
  category: Joi.string().valid('pregnancy_tips', 'baby_care', 'health', 'general').optional(),
});

const getPostsQuerySchema = Joi.object({
  page: schemas.page,
  limit: schemas.limit,
  category: Joi.string().valid('pregnancy_tips', 'baby_care', 'health', 'general').optional(),
  userId: schemas.objectId.optional(),
});

const postIdParamsSchema = Joi.object({
  id: schemas.objectId,
});

const userIdParamsSchema = Joi.object({
  userId: schemas.objectId,
});

// Routes
router.post(
  '/',
  authenticate,
  createPostLimiter,
  validateBody(createPostSchema),
  postController.createPost
);

router.get(
  '/',
  optionalAuth,
  validateQuery(getPostsQuerySchema),
  postController.getPosts
);

router.get(
  '/:id',
  optionalAuth,
  validateParams(postIdParamsSchema),
  postController.getPost
);

router.put(
  '/:id',
  authenticate,
  validateParams(postIdParamsSchema),
  validateBody(updatePostSchema),
  postController.updatePost
);

router.delete(
  '/:id',
  authenticate,
  validateParams(postIdParamsSchema),
  postController.deletePost
);

router.get(
  '/user/:userId',
  optionalAuth,
  validateParams(userIdParamsSchema),
  validateQuery(getPostsQuerySchema),
  postController.getUserPosts
);

// ==================== ENGAGEMENT ROUTES ====================

// Likes
router.post('/:id/like', authenticate, validateParams(postIdParamsSchema), engagementController.likePost);
router.delete('/:id/like', authenticate, validateParams(postIdParamsSchema), engagementController.unlikePost);

// Comments
const addCommentSchema = Joi.object({
  content: Joi.string().required().max(1000),
  parentCommentId: schemas.objectId.optional(),
  replyToUserId: schemas.objectId.optional(),
});

router.post(
  '/:id/comments',
  authenticate,
  validateParams(postIdParamsSchema),
  validateBody(addCommentSchema),
  engagementController.addComment
);

router.get(
  '/:id/comments',
  optionalAuth,
  validateParams(postIdParamsSchema),
  validateQuery(getPostsQuerySchema),
  engagementController.getComments
);

// Shares
const sharePostSchema = Joi.object({
  shareType: Joi.string().valid('repost', 'quote', 'external').optional(),
  quoteContent: Joi.string().max(500).optional(),
  platform: Joi.string().valid('facebook', 'zalo', 'messenger').optional(),
});

router.post(
  '/:id/share',
  authenticate,
  validateParams(postIdParamsSchema),
  validateBody(sharePostSchema),
  engagementController.sharePost
);

// Bookmarks
const bookmarkPostSchema = Joi.object({
  collectionName: Joi.string().max(50).optional(),
  notes: Joi.string().max(200).optional().allow(''),
});

router.post(
  '/:id/bookmark',
  authenticate,
  validateParams(postIdParamsSchema),
  validateBody(bookmarkPostSchema),
  engagementController.bookmarkPost
);

router.delete('/:id/bookmark', authenticate, validateParams(postIdParamsSchema), engagementController.removeBookmark);

module.exports = router;

