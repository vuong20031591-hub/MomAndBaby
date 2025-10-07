/**
 * Week Navigator Component
 * Điều hướng tuần thai kỳ
 */

import { Spacing } from '@/constants/home';
import { mockWeekData } from '@/data/mockPosts';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { WeekButton } from './WeekButton';

interface WeekNavigatorProps {
  currentWeek: number;
  onWeekChange: (weekNumber: number) => void;
}

export const WeekNavigator: React.FC<WeekNavigatorProps> = ({
  currentWeek,
  onWeekChange,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.weekButtonsContainer}
      style={styles.container}
    >
      {mockWeekData.map((weekData) => (
        <View key={weekData.weekNumber} style={styles.weekButtonWrapper}>
          <WeekButton data={weekData} onPress={onWeekChange} />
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
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  weekButtonWrapper: {
    marginRight: Spacing.sm,
  },
});

