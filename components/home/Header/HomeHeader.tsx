/**
 * Home Header Component
 * Header với background image, notification, countdown, weight/length info
 */

import { FontSizes, HomeColors, scaleSize } from '@/constants/home';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NotificationButton } from './NotificationButton';

interface HomeHeaderProps {
  onNotificationPress: () => void;
  onCountdownPress?: () => void;
  notificationCount?: number;
  countdownDays?: number;
  weight?: string;
  length?: string;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  onNotificationPress,
  onCountdownPress,
  notificationCount = 8,
  countdownDays = 156,
  weight = '1-2 g',
  length = '< 1 cm',
}) => {
  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <ImageBackground
        source={require('@/assets/images/home/header-bg-gradient.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={HomeColors.headerGradient}
          style={styles.gradientOverlay}
        >
          {/* Top Right: Notification Button */}
          <View style={styles.topRight}>
            <NotificationButton
              badgeCount={notificationCount}
              onPress={onNotificationPress}
            />
          </View>

          {/* Countdown Button */}
          <TouchableOpacity
            style={styles.countdownButton}
            onPress={onCountdownPress}
            activeOpacity={0.7}
          >
            <Text style={styles.countdownText}>
              Đếm ngược {countdownDays !== undefined && countdownDays !== null && countdownDays > 0 ? countdownDays : '--'} ngày
            </Text>
          </TouchableOpacity>

          {/* Weight and Length Info */}
          <View style={styles.infoContainer}>
            <View style={styles.infoLeft}>
              <Text style={styles.infoLabel}>Cân nặng</Text>
              <Text style={styles.infoValue}>{weight}</Text>
            </View>
            <View style={styles.infoRight}>
              <Text style={styles.infoLabel}>Chiều dài</Text>
              <Text style={styles.infoValue}>{length}</Text>
            </View>
          </View>

          {/* Illustration */}
          <View style={styles.illustrationContainer}>
            <Image
              source={require('@/assets/images/home/header-illustration.png')}
              style={styles.illustration}
              contentFit="contain"
            />
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: scaleSize(532),
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    flex: 1,
    paddingTop: scaleSize(59),
  },
  topRight: {
    position: 'absolute',
    top: scaleSize(59),
    right: scaleSize(16),
    zIndex: 10,
  },
  countdownButton: {
    position: 'absolute',
    top: scaleSize(65),
    left: scaleSize(16),
    backgroundColor: 'rgba(255, 244, 240, 0.8)',
    borderRadius: scaleSize(100),
    paddingVertical: scaleSize(6),
    paddingHorizontal: scaleSize(12),
    zIndex: 10,
  },
  countdownText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body04,
    lineHeight: FontSizes.body04 * 1.43,
    color: HomeColors.primary,
  },
  infoContainer: {
    position: 'absolute',
    top: scaleSize(217),
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: scaleSize(16),
    zIndex: 10,
  },
  infoLeft: {
    alignItems: 'flex-start',
  },
  infoRight: {
    alignItems: 'flex-end',
  },
  infoLabel: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body04,
    lineHeight: FontSizes.body04 * 1.43,
    color: HomeColors.primary,
    marginBottom: scaleSize(4),
  },
  infoValue: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: FontSizes.subtitle03,
    lineHeight: FontSizes.subtitle03 * 1.5,
    letterSpacing: 0.15,
    color: HomeColors.primary,
  },
  illustrationContainer: {
    position: 'absolute',
    top: scaleSize(95),
    left: scaleSize(88),
    width: scaleSize(215.5),
    height: scaleSize(178.6),
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
});
