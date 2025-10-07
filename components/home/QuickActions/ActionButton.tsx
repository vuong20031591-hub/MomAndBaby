/**
 * Action Button Component
 * Nút hành động nhanh với icon và label
 */

import { FontSizes, HomeColors, scaleSize } from '@/constants/home';
import type { QuickActionItem } from '@/types/home';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ActionButtonProps {
  item: QuickActionItem;
}

export const ActionButton: React.FC<ActionButtonProps> = ({ item }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      {/* Circle Icon Background */}
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons
          name={item.icon as any}
          size={scaleSize(24)}
          color={HomeColors.neutralN09}
        />
      </View>

      {/* Label */}
      <Text style={styles.label} numberOfLines={1}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: scaleSize(10),
    width: scaleSize(80),
  },
  iconCircle: {
    width: scaleSize(44),
    height: scaleSize(44),
    borderRadius: scaleSize(22),
    backgroundColor: '#D9D9D9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body04,
    lineHeight: FontSizes.body04 * 1.43,
    color: HomeColors.neutralN09,
    textAlign: 'right',
  },
});

