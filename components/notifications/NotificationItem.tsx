/**
 * NotificationItem Component
 * Component hiển thị từng item thông báo
 */

import React, { Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { scaleSize } from '@/constants/signup';
import { NotificationColors } from '@/constants/notifications';
import { getImageUrl } from '@/utils/image-url';
import type { Notification } from '@/types/notification';

interface NotificationItemProps {
  notification: Notification;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onPress: (id: string) => void;
}

export class NotificationItem extends Component<NotificationItemProps> {
  handleAccept = () => {
    this.props.onAccept(this.props.notification.id);
  };

  handleReject = () => {
    this.props.onReject(this.props.notification.id);
  };

  handlePress = () => {
    this.props.onPress(this.props.notification.id);
  };

  formatTimestamp = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    
    return date.toLocaleDateString('vi-VN');
  };

  renderActions = () => {
    const { notification } = this.props;

    if (!notification.canRespond) {
      let statusText = '';
      let statusColor = NotificationColors.neutral;

      if (notification.status === 'accepted') {
        statusText = 'Đã chấp nhận';
        statusColor = NotificationColors.primary;
      } else if (notification.status === 'rejected') {
        statusText = 'Đã từ chối';
        statusColor = NotificationColors.neutral;
      }

      if (statusText) {
        return (
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
          </View>
        );
      }

      return null;
    }

    return (
      <View style={styles.actionsContainer}>
        <TouchableOpacity onPress={this.handleReject} style={styles.rejectButton}>
          <Text style={styles.rejectText}>Từ chối</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity onPress={this.handleAccept} style={styles.acceptButton}>
          <Text style={styles.acceptText}>Chấp nhận</Text>
        </TouchableOpacity>
      </View>
    );
  };

  render() {
    const { notification } = this.props;

    return (
      <TouchableOpacity
        style={[styles.container, !notification.isRead && styles.unreadContainer]}
        onPress={this.handlePress}
        activeOpacity={0.7}>
        <View style={styles.contentContainer}>
          <View style={styles.userInfo}>
            {notification.user.avatar ? (
              <Image 
                source={{ uri: getImageUrl(notification.user.avatar) || notification.user.avatar }} 
                style={styles.avatar}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {notification.user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}

            <View style={styles.textContainer}>
              <Text style={styles.userName}>{notification.user.name}</Text>
              {notification.user.phone && (
                <Text style={styles.userPhone}>{notification.user.phone}</Text>
              )}
              <Text style={styles.message}>{notification.message}</Text>
              <Text style={styles.timestamp}>{this.formatTimestamp(notification.timestamp)}</Text>
            </View>
          </View>
        </View>

        {this.renderActions()}
      </TouchableOpacity>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: NotificationColors.neutralLight,
    borderRadius: scaleSize(16),
    marginHorizontal: scaleSize(16),
    marginBottom: scaleSize(12),
    shadowColor: NotificationColors.shadow,
    shadowOffset: { width: 0, height: scaleSize(6) },
    shadowOpacity: 1,
    shadowRadius: scaleSize(12),
    elevation: 3,
  },
  unreadContainer: {
    backgroundColor: NotificationColors.white,
  },
  contentContainer: {
    padding: scaleSize(8),
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scaleSize(16),
  },
  avatar: {
    width: scaleSize(72),
    height: scaleSize(72),
    borderRadius: scaleSize(16),
  },
  avatarPlaceholder: {
    backgroundColor: NotificationColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(32),
    color: NotificationColors.white,
  },
  textContainer: {
    flex: 1,
    gap: scaleSize(4),
  },
  userName: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(20),
    lineHeight: scaleSize(24),
    color: NotificationColors.black,
  },
  userPhone: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(24),
    color: NotificationColors.neutral,
  },
  message: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: NotificationColors.black,
  },
  timestamp: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(12),
    lineHeight: scaleSize(16),
    color: NotificationColors.neutral,
    marginTop: scaleSize(4),
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: NotificationColors.white,
  },
  rejectButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(16),
  },
  rejectText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(20),
    color: NotificationColors.neutral,
  },
  divider: {
    width: scaleSize(1.5),
    height: scaleSize(32),
    backgroundColor: NotificationColors.neutralBorder,
  },
  acceptButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(16),
  },
  acceptText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(20),
    color: NotificationColors.primary,
  },
  statusContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scaleSize(12),
    backgroundColor: NotificationColors.white,
  },
  statusText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(20),
  },
});

