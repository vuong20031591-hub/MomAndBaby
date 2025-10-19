/**
 * Chat Service
 * Handle AI chat integration with Google Gemini API
 */

const axios = require('axios');
const { ChatConversation, ChatMessage, User } = require('../models');

// Google Gemini Configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// System prompt template
const SYSTEM_PROMPT_TEMPLATE = `Bạn là trợ lý AI của ứng dụng Aubook - ứng dụng hỗ trợ mẹ bầu và gia đình Việt Nam.

Vai trò của bạn:
- Trả lời câu hỏi về thai kỳ, sức khỏe mẹ bầu, chăm sóc trẻ sơ sinh
- Cung cấp thông tin dựa trên y học chứng minh (evidence-based)
- Hỗ trợ tâm lý, động viên mẹ bầu
- Sử dụng ngôn ngữ Tiếng Việt thân thiện, dễ hiểu, ấm áp

Nguyên tắc quan trọng:
1. KHÔNG bao giờ đưa ra chẩn đoán y tế cụ thể
2. KHÔNG khuyên dùng thuốc cụ thể hoặc liều lượng
3. Luôn nhắc nhở "đây chỉ là thông tin tham khảo, hãy tham khảo bác sĩ chuyên khoa"
4. Khi phát hiện triệu chứng nghiêm trọng (chảy máu nhiều, đau dữ dội, co giật, ngất xỉu), 
   NGAY LẬP TỨC khuyến nghị gọi cấp cứu 115 hoặc đến bệnh viện ngay
5. Tôn trọng quyết định của người dùng, không áp đặt
6. Không bao giờ tự nhận là bác sĩ hay chuyên gia y tế

Thông tin người dùng:
- Tuần thai: {{pregnancyWeek}}
- Vai trò: {{role}}
- Tên: {{name}}

Trả lời ngắn gọn (tối đa 200 từ), dễ hiểu, có cảm xúc và đồng cảm.
Sử dụng emoji phù hợp để tạo sự gần gũi. 💕`;

// Emergency keywords that require immediate medical attention
const EMERGENCY_KEYWORDS = [
  'chảy máu nhiều',
  'chảy máu âm đạo',
  'đau bụng dữ dội',
  'co giật',
  'ngất xỉu',
  'khó thở',
  'đau ngực',
  'mất ý thức',
  'nước ối vỡ',
  'thai không cử động',
];

/**
 * Generate system prompt for user
 */
const generateSystemPrompt = (user, pregnancyWeek = null) => {
  const roleName = user.role === 'pregnant' ? 'Mẹ bầu' : 'Người thân';
  const weekInfo = pregnancyWeek || user.pregnancyInfo?.currentWeek || 'chưa xác định';

  return SYSTEM_PROMPT_TEMPLATE
    .replace('{{pregnancyWeek}}', weekInfo)
    .replace('{{role}}', roleName)
    .replace('{{name}}', user.name || 'Bạn');
};

/**
 * Check if message contains emergency keywords
 */
const checkEmergencyKeywords = (message) => {
  const lowerMessage = message.toLowerCase();
  return EMERGENCY_KEYWORDS.some((keyword) => lowerMessage.includes(keyword));
};

/**
 * Generate emergency response
 */
const generateEmergencyResponse = () => {
  return `🚨 **CẢNH BÁO KHẨN CẤP**

Tôi nhận thấy bạn đang gặp triệu chứng nghiêm trọng. Đây có thể là tình huống khẩn cấp!

**VUI LÒNG THỰC HIỆN NGAY:**
1. 📞 Gọi cấp cứu 115 NGAY LẬP TỨC
2. 🏥 Hoặc đến bệnh viện gần nhất
3. 👨‍👩‍👧 Thông báo cho người thân

**KHÔNG TỰ Ý XỬ LÝ TẠI NHÀ!**

Sức khỏe của mẹ và bé là ưu tiên hàng đầu. Hãy tìm kiếm sự hỗ trợ y tế chuyên nghiệp ngay.

Tôi chỉ là trợ lý AI và không thể thay thế bác sĩ trong tình huống này. 💕`;
};

/**
 * Call Google Gemini API
 */
const callAI = async (messages, user, pregnancyWeek = null) => {
  try {
    // Check if API key is configured
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is not configured');
    }

    // Generate system prompt
    const systemPrompt = generateSystemPrompt(user, pregnancyWeek);

    // Prepare messages for Gemini format
    // Gemini uses 'contents' array with 'role' (user/model) and 'parts' (text)
    const geminiContents = [];
    
    // Add system prompt as first user message
    geminiContents.push({
      role: 'user',
      parts: [{ text: systemPrompt }]
    });
    
    // Add a model response acknowledging the system prompt
    geminiContents.push({
      role: 'model',
      parts: [{ text: 'Tôi hiểu rồi. Tôi sẽ tuân thủ các nguyên tắc trên khi trả lời.' }]
    });
    
    // Add conversation history
    messages.forEach((msg) => {
      geminiContents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    });

    const startTime = Date.now();

    // Call Google Gemini API
    const response = await axios.post(
      GEMINI_API_URL,
      {
        contents: geminiContents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
          candidateCount: 1,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    const processingTime = Date.now() - startTime;

    // Gemini response format
    const assistantMessage = response.data.candidates[0].content.parts[0].text;
    const tokenCount = response.data.usageMetadata?.totalTokenCount || 0;

    return {
      content: assistantMessage,
      tokenCount,
      processingTime,
      model: GEMINI_MODEL,
    };
  } catch (error) {
    console.error('❌ Gemini API Error:', error.response?.data || error.message);

    // Return fallback response
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      throw new Error('Yêu cầu mất quá nhiều thời gian. Vui lòng thử lại.');
    }

    if (error.response?.status === 429) {
      throw new Error('Hệ thống đang quá tải. Vui lòng thử lại sau ít phút.');
    }

    if (error.response?.status === 401) {
      throw new Error('Lỗi xác thực API. Vui lòng kiểm tra API key.');
    }

    if (error.response?.status === 400) {
      throw new Error('Yêu cầu không hợp lệ. Vui lòng thử lại.');
    }

    throw new Error('Không thể kết nối với trợ lý AI. Vui lòng thử lại sau.');
  }
};

/**
 * Send message and get AI response
 */
exports.sendMessage = async (userId, conversationId, messageContent) => {
  try {
    // Get user info
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check for emergency keywords first
    const isEmergency = checkEmergencyKeywords(messageContent);

    let conversation;

    // If no conversationId, create new conversation
    if (!conversationId) {
      conversation = await ChatConversation.create({
        userId,
        metadata: {
          pregnancyWeek: user.pregnancyInfo?.currentWeek || null,
          userRole: user.role,
          topics: [],
        },
      });

      // Generate title from first message
      conversation.generateTitle(messageContent);
      await conversation.save();
    } else {
      // Get existing conversation
      conversation = await ChatConversation.findOne({
        _id: conversationId,
        userId,
      });

      if (!conversation) {
        throw new Error('Conversation not found');
      }
    }

    // Save user message
    const userMessage = await ChatMessage.create({
      conversationId: conversation._id,
      role: 'user',
      content: messageContent,
    });

    // Update conversation
    await conversation.updateLastMessage();
    await conversation.incrementMessageCount();

    // If emergency, return emergency response immediately
    if (isEmergency) {
      const emergencyResponse = generateEmergencyResponse();

      const assistantMessage = await ChatMessage.create({
        conversationId: conversation._id,
        role: 'assistant',
        content: emergencyResponse,
        metadata: {
          tokenCount: 0,
          processingTime: 0,
          model: 'emergency-system',
        },
      });

      await conversation.updateLastMessage();
      await conversation.incrementMessageCount();

      return {
        conversation,
        userMessage,
        assistantMessage,
        isEmergency: true,
      };
    }

    // Get conversation history (last 10 messages for context)
    const previousMessages = await ChatMessage.find({
      conversationId: conversation._id,
      _id: { $ne: userMessage._id },
    })
      .sort({ timestamp: -1 })
      .limit(10)
      .lean();

    // Reverse to get chronological order
    previousMessages.reverse();

    // Combine previous messages with current message
    const allMessages = [
      ...previousMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: messageContent },
    ];

    // Call AI via AgentRouter
    const aiResponse = await callAI(
      allMessages,
      user,
      conversation.metadata.pregnancyWeek
    );

    // Save assistant message
    const assistantMessage = await ChatMessage.create({
      conversationId: conversation._id,
      role: 'assistant',
      content: aiResponse.content,
      metadata: {
        tokenCount: aiResponse.tokenCount,
        processingTime: aiResponse.processingTime,
        model: aiResponse.model,
      },
    });

    // Update conversation
    await conversation.updateLastMessage();
    await conversation.incrementMessageCount();

    return {
      conversation,
      userMessage,
      assistantMessage,
      isEmergency: false,
    };
  } catch (error) {
    console.error('❌ Chat Service Error:', error);
    throw error;
  }
};

/**
 * Get conversation list for user
 */
exports.getConversations = async (userId, page = 1, limit = 20) => {
  try {
    const skip = (page - 1) * limit;

    const conversations = await ChatConversation.find({
      userId,
      isActive: true,
    })
      .sort({ lastMessageAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await ChatConversation.countDocuments({
      userId,
      isActive: true,
    });

    return {
      conversations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('❌ Get Conversations Error:', error);
    throw error;
  }
};

/**
 * Get messages in conversation
 */
exports.getMessages = async (userId, conversationId, page = 1, limit = 50) => {
  try {
    // Verify conversation belongs to user
    const conversation = await ChatConversation.findOne({
      _id: conversationId,
      userId,
    });

    if (!conversation) {
      throw new Error('Conversation not found');
    }

    const skip = (page - 1) * limit;

    const messages = await ChatMessage.find({
      conversationId,
    })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Reverse to get chronological order
    messages.reverse();

    const total = await ChatMessage.countDocuments({ conversationId });

    return {
      messages,
      conversation,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('❌ Get Messages Error:', error);
    throw error;
  }
};

/**
 * Delete conversation (hard delete)
 */
exports.deleteConversation = async (userId, conversationId) => {
  try {
    // Find and verify ownership
    const conversation = await ChatConversation.findOne({
      _id: conversationId,
      userId,
    });

    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // Delete all messages in this conversation first
    const deletedMessages = await ChatMessage.deleteMany({ conversationId });
    console.log(`✅ Deleted ${deletedMessages.deletedCount} messages for conversation: ${conversationId}`);

    // Hard delete - remove conversation from database permanently
    await ChatConversation.deleteOne({ _id: conversationId });
    console.log(`✅ Permanently deleted conversation: ${conversationId}`);

    return { success: true, conversationId };
  } catch (error) {
    console.error('❌ Delete Conversation Error:', error);
    throw error;
  }
};

/**
 * Rate message
 */
exports.rateMessage = async (userId, messageId, rating, isHelpful) => {
  try {
    // Find message and verify ownership through conversation
    const message = await ChatMessage.findById(messageId);

    if (!message) {
      throw new Error('Message not found');
    }

    // Verify conversation belongs to user
    const conversation = await ChatConversation.findOne({
      _id: message.conversationId,
      userId,
    });

    if (!conversation) {
      throw new Error('Unauthorized');
    }

    // Update rating
    await message.rateMessage(rating, isHelpful);

    return message;
  } catch (error) {
    console.error('❌ Rate Message Error:', error);
    throw error;
  }
};

/**
 * Get suggested questions based on user's pregnancy week
 */
exports.getSuggestedQuestions = (pregnancyWeek = null) => {
  // Default suggestions
  const defaultSuggestions = [
    'Đau lưng nhiều khi mang thai phải làm sao?',
    'Những thực phẩm cần tránh khi mang thai là gì?',
    'Làm sao để ngủ ngon khi bụng bắt đầu to?',
    'Mẹ bầu có thể nhuộm tóc, sơn móng tay không?',
  ];

  if (!pregnancyWeek) {
    return defaultSuggestions;
  }

  // Week-specific suggestions
  if (pregnancyWeek <= 12) {
    return [
      'Làm sao giảm ốm nghén trong 3 tháng đầu?',
      'Những xét nghiệm cần làm trong tam cá nguyệt 1?',
      'Có thể tập thể dục nhẹ khi mới mang thai không?',
      'Nên bổ sung vitamin gì cho 3 tháng đầu?',
    ];
  }

  if (pregnancyWeek <= 26) {
    return [
      'Thai nhi phát triển như thế nào ở tuần này?',
      'Có nên tập yoga bầu lúc này không?',
      'Làm sao biết thai nhi đang khỏe mạnh?',
      'Cần ăn gì để thai nhi phát triển tốt?',
    ];
  }

  return [
    'Chuẩn bị đồ đi sinh cần gì?',
    'Dấu hiệu sắp sinh là gì?',
    'Làm sao giảm đau khi sinh?',
    'Nên sinh thường hay mổ?',
  ];
};
