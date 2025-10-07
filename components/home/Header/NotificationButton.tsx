/**
 * Notification Button Component
 * Nút thông báo với badge
 */

import React from 'react';
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, Spacing, Shadows } from '@/constants/home';

interface NotificationButtonProps {
  badgeCount?: number;
  onPress: () => void;
}

export const NotificationButton: React.FC<NotificationButtonProps> = ({
  badgeCount = 0,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name="notifications-outline"
          size={24}
          color={HomeColors.neutralMain}
        />
        {badgeCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {badgeCount > 99 ? '99+' : badgeCount}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: HomeColors.white,
    borderRadius: 20,
    ...Shadows.small,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: HomeColors.redMain,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: HomeColors.white,
  },
  badgeText: {
    color: HomeColors.white,
    fontSize: 10,
    fontWeight: '700',
  },
});

