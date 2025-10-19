/**
 * Chat Routes
 * AI Assistant chat endpoints
 */

const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate, validateBody, validateQuery, validateParams, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const sendMessageSchema = Joi.object({
  conversationId: schemas.objectId.optional(),
  message: Joi.string().required().min(1).max(5000).messages({
    'string.empty': 'Nội dung tin nhắn không được để trống',
    'string.max': 'Tin nhắn quá dài (tối đa 5000 ký tự)',
  }),
});

const rateMessageSchema = Joi.object({
  messageId: schemas.objectId.required(),
  rating: Joi.number().integer().min(1).max(5).optional(),
  isHelpful: Joi.boolean().optional(),
});

const getMessagesQuerySchema = Joi.object({
  page: schemas.page,
  limit: Joi.number().integer().min(1).max(100).default(50),
});

const conversationIdParamsSchema = Joi.object({
  conversationId: schemas.objectId,
});

/**
 * @route   POST /api/chat/send
 * @desc    Send message and get AI response
 * @access  Private
 */
router.post(
  '/send',
  authenticate,
  validateBody(sendMessageSchema),
  chatController.sendMessage
);

/**
 * @route   GET /api/chat/conversations
 * @desc    Get list of conversations
 * @access  Private
 */
router.get(
  '/conversations',
  authenticate,
  validateQuery(getMessagesQuerySchema),
  chatController.getConversations
);

/**
 * @route   GET /api/chat/:conversationId
 * @desc    Get messages in conversation
 * @access  Private
 */
router.get(
  '/:conversationId',
  authenticate,
  validateParams(conversationIdParamsSchema),
  validateQuery(getMessagesQuerySchema),
  chatController.getMessages
);

/**
 * @route   POST /api/chat/new
 * @desc    Start new conversation
 * @access  Private
 */
router.post(
  '/new',
  authenticate,
  chatController.createConversation
);

/**
 * @route   DELETE /api/chat/:conversationId
 * @desc    Delete conversation
 * @access  Private
 */
router.delete(
  '/:conversationId',
  authenticate,
  validateParams(conversationIdParamsSchema),
  chatController.deleteConversation
);

/**
 * @route   POST /api/chat/rate
 * @desc    Rate AI response
 * @access  Private
 */
router.post(
  '/rate',
  authenticate,
  validateBody(rateMessageSchema),
  chatController.rateMessage
);

/**
 * @route   GET /api/chat/suggestions
 * @desc    Get suggested questions based on user's pregnancy week
 * @access  Private
 */
router.get(
  '/suggestions',
  authenticate,
  chatController.getSuggestions
);

module.exports = router;
