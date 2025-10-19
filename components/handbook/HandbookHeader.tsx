/**
 * Handbook Header Component
 * Header cho trang Cẩm nang với tiêu đề và icon thông báo
 */

import { HandbookColors, Spacing, Typography } from '@/constants/handbook';
import { Ionicons } from '@expo/vector-icons';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface HandbookHeaderProps {
  onNotificationPress?: () => void;
  notificationCount?: number;
}

export const HandbookHeader: React.FC<HandbookHeaderProps> = ({
  onNotificationPress,
  notificationCount = 0,
}) => {
  return (
    <View style={styles.container}>
      {/* Top Gradient Background */}
      <LinearGradient
        colors={HandbookColors.topGradient as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradient}
      />

      {/* Header Content */}
      <View style={styles.content}>
        <MaskedView
          maskElement={
            <Text style={styles.title}>Cẩm nang</Text>
          }
        >
          <LinearGradient
            colors={HandbookColors.gradient as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.titleGradient}
          >
            <Text style={[styles.title, { opacity: 0 }]}>Cẩm nang</Text>
          </LinearGradient>
        </MaskedView>

        <TouchableOpacity
          style={styles.notificationButton}
          onPress={onNotificationPress}
          activeOpacity={0.7}
        >
          <Ionicons
            name="notifications-outline"
            size={24}
            color={HandbookColors.black}
          />
          {notificationCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {notificationCount > 99 ? '99+' : notificationCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 109,
    position: 'relative',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  titleGradient: {
    paddingVertical: 2,
  },
  title: {
    ...Typography.title,
    color: HandbookColors.black,
  },
  notificationButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
});

