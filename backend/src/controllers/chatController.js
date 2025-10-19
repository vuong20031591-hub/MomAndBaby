/**
 * Chat Controller
 * Handle AI Assistant chat endpoints
 */

const chatService = require('../services/chatService');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

/**
 * @route   POST /api/chat/send
 * @desc    Send message and get AI response
 * @access  Private
 */
exports.sendMessage = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { conversationId, message } = req.body;

  // Validate message
  if (!message || message.trim().length === 0) {
    throw new APIError('Nội dung tin nhắn không được để trống', 400);
  }

  if (message.length > 5000) {
    throw new APIError('Tin nhắn quá dài (tối đa 5000 ký tự)', 400);
  }

  // Send message and get AI response
  const result = await chatService.sendMessage(userId, conversationId, message.trim());

  res.status(200).json({
    success: true,
    message: result.isEmergency
      ? 'Phát hiện tình huống khẩn cấp'
      : 'Tin nhắn đã được gửi',
    data: {
      conversation: {
        id: result.conversation._id,
        title: result.conversation.title,
        lastMessageAt: result.conversation.lastMessageAt,
      },
      userMessage: {
        id: result.userMessage._id,
        content: result.userMessage.content,
        timestamp: result.userMessage.timestamp,
      },
      assistantMessage: {
        id: result.assistantMessage._id,
        content: result.assistantMessage.content,
        timestamp: result.assistantMessage.timestamp,
        metadata: result.assistantMessage.metadata,
      },
      isEmergency: result.isEmergency,
    },
  });
});

/**
 * @route   GET /api/chat/conversations
 * @desc    Get list of conversations
 * @access  Private
 */
exports.getConversations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  // Get conversations
  const result = await chatService.getConversations(userId, page, limit);

  res.status(200).json({
    success: true,
    message: 'Lấy danh sách cuộc trò chuyện thành công',
    data: {
      conversations: result.conversations,
      pagination: result.pagination,
    },
  });
});

/**
 * @route   GET /api/chat/:conversationId
 * @desc    Get messages in conversation
 * @access  Private
 */
exports.getMessages = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { conversationId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;

  // Validate conversationId
  if (!conversationId) {
    throw new APIError('Conversation ID is required', 400);
  }

  // Get messages
  const result = await chatService.getMessages(userId, conversationId, page, limit);

  res.status(200).json({
    success: true,
    message: 'Lấy tin nhắn thành công',
    data: {
      messages: result.messages,
      conversation: {
        id: result.conversation._id,
        title: result.conversation.title,
        messageCount: result.conversation.messageCount,
        lastMessageAt: result.conversation.lastMessageAt,
      },
      pagination: result.pagination,
    },
  });
});

/**
 * @route   POST /api/chat/new
 * @desc    Start new conversation (optional - can auto-create on first message)
 * @access  Private
 */
exports.createConversation = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { User } = require('../models');

  // Get user info
  const user = await User.findById(userId);
  if (!user) {
    throw new APIError('User not found', 404);
  }

  // Create new conversation
  const { ChatConversation } = require('../models');
  const conversation = await ChatConversation.create({
    userId,
    metadata: {
      pregnancyWeek: user.pregnancyInfo?.currentWeek || null,
      userRole: user.role,
      topics: [],
    },
  });

  res.status(201).json({
    success: true,
    message: 'Tạo cuộc trò chuyện mới thành công',
    data: {
      conversation: {
        id: conversation._id,
        title: conversation.title,
        startedAt: conversation.startedAt,
      },
    },
  });
});

/**
 * @route   DELETE /api/chat/:conversationId
 * @desc    Delete conversation
 * @access  Private
 */
exports.deleteConversation = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { conversationId } = req.params;

  // Validate conversationId
  if (!conversationId) {
    throw new APIError('Conversation ID is required', 400);
  }

  // Delete conversation
  await chatService.deleteConversation(userId, conversationId);

  res.status(200).json({
    success: true,
    message: 'Xóa cuộc trò chuyện thành công',
  });
});

/**
 * @route   POST /api/chat/rate
 * @desc    Rate AI response
 * @access  Private
 */
exports.rateMessage = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { messageId, rating, isHelpful } = req.body;

  // Validate messageId
  if (!messageId) {
    throw new APIError('Message ID is required', 400);
  }

  // Validate rating (optional)
  if (rating !== undefined && (rating < 1 || rating > 5)) {
    throw new APIError('Rating must be between 1 and 5', 400);
  }

  // Rate message
  const message = await chatService.rateMessage(userId, messageId, rating, isHelpful);

  res.status(200).json({
    success: true,
    message: 'Đánh giá tin nhắn thành công',
    data: {
      message: {
        id: message._id,
        rating: message.metadata.rating,
        isHelpful: message.metadata.isHelpful,
      },
    },
  });
});

/**
 * @route   GET /api/chat/suggestions
 * @desc    Get suggested questions based on user's pregnancy week
 * @access  Private
 */
exports.getSuggestions = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { User } = require('../models');

  // Get user info
  const user = await User.findById(userId);
  if (!user) {
    throw new APIError('User not found', 404);
  }

  // Get pregnancy week
  const pregnancyWeek = user.pregnancyInfo?.currentWeek || null;

  // Get suggestions
  const suggestions = chatService.getSuggestedQuestions(pregnancyWeek);

  res.status(200).json({
    success: true,
    message: 'Lấy gợi ý câu hỏi thành công',
    data: {
      suggestions,
      pregnancyWeek,
    },
  });
});
