/**
 * Week Button Component
 * Nút chọn tuần thai kỳ
 */

import { FontSizes, HomeColors } from '@/constants/home';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface WeekData {
  weekNumber: number;
  isCurrent: boolean;
  isSelected?: boolean;
}

interface WeekButtonProps {
  data: WeekData;
  onPress: (weekNumber: number) => void;
}

export const WeekButton: React.FC<WeekButtonProps> = ({ data, onPress }) => {
  const { weekNumber, isCurrent, isSelected } = data;

  // Selected week (tuần được chọn) - hiển thị gradient
  if (isSelected) {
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
          style={styles.selectedButton}
        >
          <Text style={styles.selectedText}>{weekNumber}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Current week (tuần hiện tại) - hiển thị border, không gradient
  if (isCurrent) {
    return (
      <TouchableOpacity
        style={[styles.container, styles.normalButton]}
        onPress={() => onPress(weekNumber)}
        activeOpacity={0.7}
      >
        <Text style={styles.normalText}>{weekNumber}</Text>
      </TouchableOpacity>
    );
  }

  // Normal week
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
    width: 54, // Tăng thêm từ 50 lên 54
    height: 54, // Tăng thêm từ 50 lên 54
  },
  currentButton: {
    width: '100%',
    height: '100%',
    borderRadius: 27, // Tăng từ 25 lên 27 để phù hợp với size 54
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentText: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: FontSizes.body01 + 3, // Fixed for iPhone 17 Pro Max
    lineHeight: (FontSizes.body01 + 3) * 1.2, // Fixed for iPhone 17 Pro Max
    letterSpacing: 0.15,
    color: HomeColors.white,
    textAlign: 'center',
  },
  selectedButton: {
    width: '100%',
    height: '100%',
    borderRadius: 27, // Tăng từ 25 lên 27 để phù hợp với size 54
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9, // Hơi nhạt hơn current week
  },
  selectedText: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: FontSizes.body01 + 3, // Fixed for iPhone 17 Pro Max
    lineHeight: (FontSizes.body01 + 3) * 1.2, // Fixed for iPhone 17 Pro Max
    letterSpacing: 0.15,
    color: HomeColors.white,
    textAlign: 'center',
  },
  normalButton: {
    borderWidth: 2.0, // Fixed for iPhone 17 Pro Max
    borderColor: HomeColors.primaryP04,
    borderRadius: 27, // Tăng từ 25 lên 27 để phù hợp với size 54
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: HomeColors.white,
  },
  normalText: {
    fontFamily: 'Inter',
    fontWeight: '500',
    fontSize: FontSizes.body01 + 3, // Fixed for iPhone 17 Pro Max
    lineHeight: (FontSizes.body01 + 3) * 1.2, // Fixed for iPhone 17 Pro Max
    color: HomeColors.primaryP04,
    textAlign: 'center',
  },
});

