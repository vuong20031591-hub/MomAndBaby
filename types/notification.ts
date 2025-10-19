/**
 * Notification Types
 * TypeScript interfaces cho hệ thống thông báo
 */

export type NotificationType = 'connection' | 'system' | 'post' | 'comment' | 'like';

export type NotificationStatus = 'pending' | 'accepted' | 'rejected' | 'read' | 'unread';

export interface NotificationUser {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  status: NotificationStatus;
  user: NotificationUser;
  message: string;
  timestamp: Date;
  isRead: boolean;
  // For connection requests
  canRespond?: boolean;
  targetId?: string; // Relationship ID for connection requests
}

export interface NotificationFilter {
  type: 'all' | 'connection' | 'system';
}

