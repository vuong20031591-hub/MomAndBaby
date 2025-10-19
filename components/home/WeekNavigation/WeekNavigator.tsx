/**
 * Week Navigator Component
 * Điều hướng tuần thai kỳ
 */

import { getAllWeekNumbers } from '@/constants/pregnancy-weeks';
import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { WeekButton } from './WeekButton';

// Fixed values for iPhone 17 Pro Max to prevent layout jumping
const SCREEN_WIDTH = 454; // iPhone 17 Pro Max width
const BUTTON_WIDTH = 54; // Tăng thêm từ 50 lên 54
const BUTTON_MARGIN = 10;
const BUTTON_TOTAL_WIDTH = BUTTON_WIDTH + BUTTON_MARGIN;

// Fixed target position for iPhone 17 Pro Max to prevent layout jumping
const TARGET_POSITION = 160; // Dịch sang trái từ 175 xuống 160 để align với text "hiện tại"

interface WeekNavigatorProps {
  currentWeek: number;
  selectedWeek?: number;
  onWeekChange: (weekNumber: number) => void;
}

export const WeekNavigator: React.FC<WeekNavigatorProps> = ({
  currentWeek,
  selectedWeek,
  onWeekChange,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const allWeeks = getAllWeekNumbers().slice(1); // Bỏ tuần 0, chỉ lấy 1-40

  /**
   * Scroll to a specific week (align with "hiện tại" label)
   */
  const scrollToWeek = (weekNumber: number) => {
    if (scrollViewRef.current && weekNumber > 0) {
      // Tính vị trí của tuần trong list (tuần 1 = index 0)
      const itemIndex = weekNumber - 1;
      
      // Tính padding bên trái
      const targetPosition = TARGET_POSITION;
      const sidePadding = targetPosition - (BUTTON_WIDTH / 2);

      // Vị trí center của button trong content (bao gồm cả padding)
      // Với gap trong flexbox: position = paddingLeft + index * (width + gap) + width/2
      const buttonCenterPosition = sidePadding + (itemIndex * BUTTON_TOTAL_WIDTH) + (BUTTON_WIDTH / 2);

      // Scroll để button center align với TARGET_POSITION trên màn hình
      const scrollPosition = buttonCenterPosition - targetPosition;
      
      scrollViewRef.current.scrollTo({
        x: Math.max(0, scrollPosition),
        animated: true,
      });
    }
  };

  // Track previous selectedWeek to detect reset
  const prevSelectedWeekRef = useRef<number | null | undefined>(selectedWeek);

  // Auto scroll to current week on mount
  useEffect(() => {
    setTimeout(() => {
      scrollToWeek(currentWeek);
    }, 300);
  }, [currentWeek]);

  // Auto scroll when week selection changes
  useEffect(() => {
    const prevSelectedWeek = prevSelectedWeekRef.current;
    
    // User selected a different week
    if (selectedWeek !== undefined && selectedWeek !== null) {
      scrollToWeek(selectedWeek);
    } 
    // User reset to current week (from a selected week to null/undefined)
    else if (prevSelectedWeek !== null && prevSelectedWeek !== undefined && 
             (selectedWeek === null || selectedWeek === undefined)) {
      scrollToWeek(currentWeek);
    }
    
    // Update ref for next comparison
    prevSelectedWeekRef.current = selectedWeek;
  }, [selectedWeek, currentWeek]);

  // Tính padding để tuần 1 align với chữ "hiện tại"
  const sidePadding = TARGET_POSITION - (BUTTON_WIDTH / 2);

  return (
    <ScrollView
      ref={scrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.weekButtonsContainer,
        { paddingLeft: sidePadding, paddingRight: sidePadding }
      ]}
      style={styles.container}
    >
      {allWeeks.map((weekNumber) => (
        <View key={weekNumber} style={styles.weekButtonWrapper}>
          <WeekButton 
            data={{ 
              weekNumber, 
              isCurrent: weekNumber === currentWeek,
              isSelected: selectedWeek !== undefined && weekNumber === selectedWeek
            }} 
            onPress={onWeekChange} 
          />
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
  weekButtonsContainer: {
    // Padding được tính động để center các tuần
    gap: BUTTON_MARGIN, // Sử dụng BUTTON_MARGIN để consistent
    alignItems: 'center',
  },
  weekButtonWrapper: {
    // Không cần marginRight vì đã dùng gap ở parent
  },
});

