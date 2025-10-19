/**
 * Chat Service
 * API calls for AI Assistant chat functionality
 */

import api from './api';
import type {
  SendMessageRequest,
  SendMessageResponse,
  GetConversationsResponse,
  GetMessagesResponse,
  SuggestionsResponse,
  RateMessageRequest,
} from '@/types/chat';

class ChatService {
  /**
   * Send message to AI assistant
   */
  async sendMessage(data: SendMessageRequest): Promise<SendMessageResponse> {
    const response = await api.post('/chat/send', data);
    return response.data.data;
  }

  /**
   * Get list of conversations
   */
  async getConversations(page: number = 1, limit: number = 20): Promise<GetConversationsResponse> {
    const response = await api.get('/chat/conversations', {
      params: { page, limit },
    });
    return response.data.data;
  }

  /**
   * Get messages from a conversation
   */
  async getMessages(conversationId: string, page: number = 1, limit: number = 50): Promise<GetMessagesResponse> {
    const response = await api.get(`/chat/${conversationId}`, {
      params: { page, limit },
    });
    return response.data.data;
  }

  /**
   * Create new conversation
   */
  async createConversation(pregnancyWeek?: number): Promise<{ conversation: { id: string; title: string; startedAt: Date } }> {
    const response = await api.post('/chat/new', { pregnancyWeek });
    return response.data.data;
  }

  /**
   * Delete conversation
   */
  async deleteConversation(conversationId: string): Promise<void> {
    await api.delete(`/chat/${conversationId}`);
  }

  /**
   * Rate AI message
   */
  async rateMessage(data: RateMessageRequest): Promise<void> {
    await api.post('/chat/rate', data);
  }

  /**
   * Get suggested questions
   */
  async getSuggestions(): Promise<SuggestionsResponse> {
    try {
      const response = await api.get('/chat/suggestions');
      return response.data.data;
    } catch (error: any) {
      // Return fallback suggestions if API fails
      console.warn('Failed to load suggestions from API, using fallback:', error.message);
      return {
        suggestions: [
          'Đau lưng nhiều khi mang thai phải làm sao?',
          'Những thực phẩm cần tránh khi mang thai là gì?',
          'Làm sao để ngủ ngon khi bụng bắt đầu to?',
          'Mẹ bầu có thể nhuộm tóc, sơn móng tay không?',
        ],
        pregnancyWeek: null,
      };
    }
  }
}

export default new ChatService();
