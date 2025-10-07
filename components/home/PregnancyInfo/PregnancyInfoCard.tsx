/**
 * Pregnancy Info Card Component
 * Card hiển thị thông tin tuần thai hiện tại
 */

import { FontSizes, HomeColors, scaleSize } from '@/constants/home';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

interface PregnancyInfoCardProps {
  currentWeek: number;
  currentDay: number;
  dueDate: string;
  weight: string;
  length: string;
  message: string;
}

export const PregnancyInfoCard: React.FC<PregnancyInfoCardProps> = ({
  currentWeek,
  currentDay,
  dueDate,
  weight,
  length,
  message,
}) => {
  // Calculate progress (assuming 7 days per week)
  const progress = (currentDay / 7) * 100;

  return (
    <View style={styles.container}>
      {/* Top Section */}
      <View style={styles.topSection}>
        {/* Row 1: Tuần thai hiện tại */}
        <View style={styles.row}>
          <Text style={styles.label}>Tuần thai hiện tại</Text>
          <View style={styles.weekInfo}>
            <Text style={styles.weekText}>Tuần {currentWeek} </Text>
            <View style={styles.dot} />
            <Text style={styles.weekText}>Ngày {currentDay}</Text>
          </View>
        </View>

        {/* Progress Bars */}
        <View style={styles.progressContainer}>
          {/* Active progress bar */}
          <View style={styles.progressBarWrapper}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
          {/* Inactive bars */}
          <View style={styles.inactiveBar} />
          <View style={styles.inactiveBar} />
        </View>

        {/* Row 2: Ngày dự sinh */}
        <View style={styles.row}>
          <Text style={styles.label}>Ngày dự sinh</Text>
          <Text style={styles.weekText}>{dueDate}</Text>
        </View>
      </View>

      {/* Bottom Section with Image and Message */}
      <View style={styles.bottomSection}>
        <Image
          source={require('@/assets/images/home/post-image-5-58e0e5.png')}
          style={styles.image}
          resizeMode="cover"
        />
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: scaleSize(361),
    backgroundColor: HomeColors.primaryP01,
    borderRadius: scaleSize(16),
    borderWidth: scaleSize(1),
    borderColor: HomeColors.white,
  },
  topSection: {
    padding: scaleSize(12),
    paddingHorizontal: scaleSize(16),
    gap: scaleSize(8),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body04,
    lineHeight: FontSizes.body04 * 1.43,
    color: HomeColors.primary,
  },
  weekInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(6),
  },
  weekText: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: FontSizes.subtitle04,
    lineHeight: FontSizes.subtitle04 * 1.43,
    letterSpacing: 0.1,
    color: HomeColors.primary,
  },
  dot: {
    width: scaleSize(4),
    height: scaleSize(4),
    borderRadius: scaleSize(2),
    backgroundColor: HomeColors.primary,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: scaleSize(6),
    alignItems: 'stretch',
  },
  progressBarWrapper: {
    flex: 1,
    height: scaleSize(8),
    backgroundColor: 'rgba(255, 82, 86, 0.1)',
    borderRadius: scaleSize(7.65),
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: HomeColors.primary,
    borderRadius: scaleSize(3.82),
  },
  inactiveBar: {
    flex: 1,
    height: scaleSize(8),
    backgroundColor: 'rgba(255, 82, 86, 0.1)',
    borderRadius: scaleSize(100),
  },
  bottomSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(12),
    padding: scaleSize(8),
    backgroundColor: '#FFECE5',
    borderBottomLeftRadius: scaleSize(16),
    borderBottomRightRadius: scaleSize(16),
  },
  image: {
    width: scaleSize(60),
    height: scaleSize(60),
    borderRadius: scaleSize(16),
    overflow: 'hidden',
  },
  message: {
    flex: 1,
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body04,
    lineHeight: FontSizes.body04 * 1.43,
    color: HomeColors.black,
  },
});

