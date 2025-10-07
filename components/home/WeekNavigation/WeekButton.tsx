/**
 * Week Button Component
 * Nút chọn tuần thai kỳ
 */

import { FontSizes, HomeColors, scaleSize } from '@/constants/home';
import type { WeekData } from '@/types/home';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface WeekButtonProps {
  data: WeekData;
  onPress: (weekNumber: number) => void;
}

export const WeekButton: React.FC<WeekButtonProps> = ({ data, onPress }) => {
  const { weekNumber, isCurrent } = data;

  if (isCurrent) {
    return (
      <TouchableOpacity
        style={styles.container}
        onPress={() => onPress(weekNumber)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={HomeColors.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.currentButton}
        >
          <Text style={styles.currentText}>{weekNumber}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.container, styles.normalButton]}
      onPress={() => onPress(weekNumber)}
      activeOpacity={0.7}
    >
      <Text style={styles.normalText}>{weekNumber}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: scaleSize(44),
    height: scaleSize(44),
  },
  currentButton: {
    width: '100%',
    height: '100%',
    borderRadius: scaleSize(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentText: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: FontSizes.body01,
    lineHeight: FontSizes.body01 * 1.2,
    letterSpacing: 0.15,
    color: HomeColors.white,
    textAlign: 'center',
  },
  normalButton: {
    borderWidth: scaleSize(1.5),
    borderColor: HomeColors.primaryP04,
    borderRadius: scaleSize(22),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: HomeColors.white,
  },
  normalText: {
    fontFamily: 'Inter',
    fontWeight: '500',
    fontSize: FontSizes.body01,
    lineHeight: FontSizes.body01 * 1.2,
    color: HomeColors.primaryP04,
    textAlign: 'center',
  },
});

