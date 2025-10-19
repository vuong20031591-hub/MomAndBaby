/**
 * Handbook Routes
 * API endpoints cho cẩm nang
 */

const express = require('express');
const router = express.Router();
const handbookController = require('../controllers/handbookController');
const handbookEngagementController = require('../controllers/handbookEngagementController');
const { optionalAuth, authenticate } = require('../middlewares/auth');
const Joi = require('joi');
const { validateParams, validateQuery, validateBody, schemas } = require('../middlewares/validation');

// Validation schemas
const categoryIdSchema = Joi.object({
  categoryId: Joi.string().required(),
});

const articleIdSchema = Joi.object({
  articleId: Joi.string().required(),
});

const getArticlesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  categoryId: Joi.string().optional(),
  search: Joi.string().min(2).optional(),
  tags: Joi.alternatives().try(
    Joi.string(),
    Joi.array().items(Joi.string())
  ).optional(),
});

const searchQuerySchema = Joi.object({
  q: Joi.string().min(2).required(),
  categoryId: Joi.string().optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

// Routes

// Categories
router.get('/categories', handbookController.getCategories);
router.get('/categories/:categoryId', validateParams(categoryIdSchema), handbookController.getCategory);
router.get(
  '/categories/:categoryId/articles',
  validateParams(categoryIdSchema),
  validateQuery(getArticlesQuerySchema),
  handbookController.getArticlesByCategory
);

// Articles
router.get('/articles', validateQuery(getArticlesQuerySchema), handbookController.getAllArticles);
router.get('/articles/:articleId', optionalAuth, validateParams(articleIdSchema), handbookController.getArticle);

// Search
router.get('/search', validateQuery(searchQuerySchema), handbookController.searchArticles);

// ==================== ENGAGEMENT ROUTES ====================

// Likes
router.post(
  '/articles/:articleId/like',
  authenticate,
  validateParams(articleIdSchema),
  handbookEngagementController.likeArticle
);
router.delete(
  '/articles/:articleId/like',
  authenticate,
  validateParams(articleIdSchema),
  handbookEngagementController.unlikeArticle
);

// Comments
const addCommentSchema = Joi.object({
  content: Joi.string().required().max(1000),
  parentCommentId: schemas.objectId.optional(),
  replyToUserId: schemas.objectId.optional(),
});

router.post(
  '/articles/:articleId/comments',
  authenticate,
  validateParams(articleIdSchema),
  validateBody(addCommentSchema),
  handbookEngagementController.addComment
);

router.get(
  '/articles/:articleId/comments',
  optionalAuth,
  validateParams(articleIdSchema),
  validateQuery(getArticlesQuerySchema),
  handbookEngagementController.getComments
);

// Comment management
const commentIdSchema = Joi.object({
  id: schemas.objectId,
});

const editCommentSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

router.put(
  '/comments/:id',
  authenticate,
  validateParams(commentIdSchema),
  validateBody(editCommentSchema),
  handbookEngagementController.editComment
);

router.delete(
  '/comments/:id',
  authenticate,
  validateParams(commentIdSchema),
  handbookEngagementController.deleteComment
);

router.get(
  '/comments/:id/replies',
  optionalAuth,
  validateParams(commentIdSchema),
  handbookEngagementController.getCommentReplies
);

router.post(
  '/comments/:id/like',
  authenticate,
  validateParams(commentIdSchema),
  handbookEngagementController.likeComment
);

router.delete(
  '/comments/:id/like',
  authenticate,
  validateParams(commentIdSchema),
  handbookEngagementController.unlikeComment
);

// Shares
const shareArticleSchema = Joi.object({
  shareType: Joi.string().valid('repost', 'quote', 'external').optional(),
  quoteContent: Joi.string().max(500).optional(),
  platform: Joi.string().valid('facebook', 'zalo', 'messenger').optional(),
});

router.post(
  '/articles/:articleId/share',
  authenticate,
  validateParams(articleIdSchema),
  validateBody(shareArticleSchema),
  handbookEngagementController.shareArticle
);

module.exports = router;

