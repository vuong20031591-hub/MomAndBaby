/**
 * Notifications Constants
 * Constants và mock data cho màn hình thông báo
 */

import type { Notification } from '@/types/notification';

export const NotificationColors = {
  primary: '#FF5256',
  primaryLight: '#FF9799',
  neutral: '#576375',
  neutralLight: '#F7F7F7',
  neutralBorder: '#F0F0F1',
  white: '#FFFFFF',
  black: '#0D0D0D',
  gradient: ['#FF9799', '#FF5256'],
  shadow: 'rgba(0, 43, 76, 0.05)',
};

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'connection',
    status: 'pending',
    user: {
      id: 'user1',
      name: 'Nguyễn Văn A',
      phone: '0123 456 789',
      avatar: 'https://i.pravatar.cc/150?img=1',
    },
    message: 'Đã gửi yêu cầu kết nối!',
    timestamp: new Date('2025-10-06T09:30:00'),
    isRead: false,
    canRespond: true,
  },
  {
    id: '2',
    type: 'connection',
    status: 'rejected',
    user: {
      id: 'user2',
      name: 'Trần Thị B',
      phone: '0987 654 321',
      avatar: 'https://i.pravatar.cc/150?img=2',
    },
    message: 'Đã gửi yêu cầu kết nối!',
    timestamp: new Date('2025-10-06T08:15:00'),
    isRead: true,
    canRespond: false,
  },
  {
    id: '3',
    type: 'connection',
    status: 'accepted',
    user: {
      id: 'user3',
      name: 'Lê Văn C',
      phone: '0369 258 147',
      avatar: 'https://i.pravatar.cc/150?img=3',
    },
    message: 'Đã gửi yêu cầu kết nối!',
    timestamp: new Date('2025-10-05T16:45:00'),
    isRead: true,
    canRespond: false,
  },
  {
    id: '4',
    type: 'system',
    status: 'read',
    user: {
      id: 'system',
      name: 'Hệ thống',
      phone: '',
      avatar: undefined,
    },
    message: 'Chào mừng bạn đến với Aubook! Hãy hoàn thiện hồ sơ của bạn.',
    timestamp: new Date('2025-10-05T10:00:00'),
    isRead: true,
    canRespond: false,
  },
  {
    id: '5',
    type: 'connection',
    status: 'pending',
    user: {
      id: 'user4',
      name: 'Phạm Thị D',
      phone: '0912 345 678',
      avatar: 'https://i.pravatar.cc/150?img=4',
    },
    message: 'Đã gửi yêu cầu kết nối!',
    timestamp: new Date('2025-10-04T14:20:00'),
    isRead: false,
    canRespond: true,
  },
];

