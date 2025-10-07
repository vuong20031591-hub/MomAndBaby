/**
 * Quick Actions Grid Component
 * Lưới các nút hành động nhanh
 */

import { HomeColors, Spacing, scaleSize } from '@/constants/home';
import type { QuickActionItem } from '@/types/home';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActionButton } from './ActionButton';

interface QuickActionsGridProps {
  onActionPress: (actionId: string) => void;
}

export const QuickActionsGrid: React.FC<QuickActionsGridProps> = ({
  onActionPress,
}) => {
  // SOS button - cố định
  const sosAction: QuickActionItem = {
    id: 'sos',
    title: 'SOS',
    icon: 'alert-circle',
    onPress: () => onActionPress('sos'),
  };

  // Các button khác - có thể scroll
  const scrollableActions: QuickActionItem[] = [
    {
      id: 'video-3d',
      title: 'Video 3D',
      icon: 'video-3d',
      onPress: () => onActionPress('video-3d'),
    },
    {
      id: 'diary',
      title: 'Nhật ký',
      icon: 'book-open-variant',
      onPress: () => onActionPress('diary'),
    },
    {
      id: 'pregnancy-book',
      title: 'Sổ thai kỳ',
      icon: 'notebook',
      onPress: () => onActionPress('pregnancy-book'),
    },
    {
      id: 'family',
      title: 'Gia đình',
      icon: 'account-group',
      onPress: () => onActionPress('family'),
    },
    {
      id: 'verify',
      title: 'Xác thực',
      icon: 'shield-check',
      onPress: () => onActionPress('verify'),
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.actionsRow}>
        {/* SOS Button - Cố định bên trái */}
        <View style={styles.sosContainer}>
          <ActionButton item={sosAction} />
        </View>

        {/* Các button khác - Scroll ngang */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollableGrid}
          style={styles.scrollView}
        >
          {scrollableActions.map((action) => (
            <View key={action.id} style={styles.gridItem}>
              <ActionButton item={action} />
            </View>
          ))}
        </ScrollView>
      </View>
      <View style={styles.divider} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: HomeColors.white,
    paddingVertical: Spacing.lg,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  sosContainer: {
    width: scaleSize(80),
    marginRight: scaleSize(8),
  },
  scrollView: {
    flex: 1,
  },
  scrollableGrid: {
    flexDirection: 'row',
    gap: 0,
    paddingRight: Spacing.lg,
  },
  gridItem: {
    width: scaleSize(80),
  },
  divider: {
    height: scaleSize(1.5),
    backgroundColor: HomeColors.neutralN02,
    marginTop: Spacing.lg,
  },
});

