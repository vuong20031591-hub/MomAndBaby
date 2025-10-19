/**
 * Notification Service
 * Handle notification-related API calls
 */

import type { APIResponse } from './api';
import apiClient, { handleAPIError } from './api';

export interface NotificationUser {
  _id: string;
  name: string;
  avatar?: string;
  role: string;
}

export interface NotificationData {
  _id: string;
  recipientId: string;
  senderId: NotificationUser;
  type: 'family_request' | 'family_accepted' | 'family_rejected' | 'system' | 'like' | 'comment' | 'share' | 'follow';
  targetType?: string;
  targetId?: string;
  content: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetNotificationsResponse {
  notifications: NotificationData[];
  unreadCount: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class NotificationService {
  private retryCount = 0;
  private maxRetries = 3;
  private retryDelay = 1000; // 1 second

  /**
   * Get user notifications with retry logic
   */
  async getNotifications(params?: {
    page?: number;
    limit?: number;
    isRead?: boolean;
  }): Promise<GetNotificationsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetNotificationsResponse>>(
        '/notifications',
        { params }
      );
      this.retryCount = 0; // Reset retry count on success
      return response.data.data!;
    } catch (error: any) {
      // Check if it's a rate limit error (429)
      if (error.response?.status === 429 && this.retryCount < this.maxRetries) {
        this.retryCount++;
        const delay = this.retryDelay * Math.pow(2, this.retryCount - 1); // Exponential backoff
        console.log(`[NotificationService] Rate limited, retrying in ${delay}ms (attempt ${this.retryCount}/${this.maxRetries})`);

        await new Promise(resolve => setTimeout(resolve, delay));
        return this.getNotifications(params); // Retry
      }

      this.retryCount = 0; // Reset retry count on final error
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      await apiClient.put(`/notifications/${notificationId}/read`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    try {
      await apiClient.put('/notifications/read-all');
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await apiClient.delete(`/notifications/${notificationId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

const notificationService = new NotificationService();
export default notificationService;
