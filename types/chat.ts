/**
 * Chat Types
 * TypeScript interfaces for AI Assistant chat
 */

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: {
    tokenCount?: number;
    model?: string;
    rating?: number;
    isHelpful?: boolean;
    processingTime?: number;
  };
}

export interface Conversation {
  id: string;
  title: string;
  messageCount: number;
  lastMessageAt: Date;
  startedAt: Date;
  metadata?: {
    pregnancyWeek?: number;
    userRole?: string;
    topics?: string[];
  };
}

export interface SendMessageRequest {
  conversationId?: string;
  message: string;
}

export interface SendMessageResponse {
  conversation: {
    id: string;
    title: string;
    lastMessageAt: Date;
  };
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  isEmergency: boolean;
}

export interface GetConversationsResponse {
  conversations: Conversation[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNextPage: boolean;
  };
}

export interface GetMessagesResponse {
  messages: ChatMessage[];
  conversation: Conversation;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNextPage: boolean;
  };
}

export interface SuggestionsResponse {
  suggestions: string[];
  pregnancyWeek: number | null;
}

export interface RateMessageRequest {
  messageId: string;
  rating?: number;
  isHelpful?: boolean;
}
