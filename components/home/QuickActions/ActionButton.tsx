/**
 * Action Button Component
 * Nút hành động nhanh với icon và label từ Figma
 */

import { FontSizes, HomeColors, scaleSize } from '@/constants/home';
import type { QuickActionItem } from '@/types/home';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { DiaryIcon, FamilyIcon, PregnancyBookIcon, SOSIcon, Video3DIcon } from './QuickActionIcons';

interface ActionButtonProps {
  item: QuickActionItem;
}

/**
 * Render icon dựa vào action ID
 */
const renderIcon = (actionId: string) => {
  const iconSize = 44;

  switch (actionId) {
    case 'sos':
      return <SOSIcon size={iconSize} />;
    case 'video-3d':
      return <Video3DIcon size={iconSize} />;
    case 'diary':
      return <DiaryIcon size={iconSize} />;
    case 'pregnancy-book':
      return <PregnancyBookIcon size={iconSize} />;
    case 'family':
      return <FamilyIcon size={iconSize} />;
    default:
      return <SOSIcon size={iconSize} />;
  }
};

export const ActionButton: React.FC<ActionButtonProps> = ({ item }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      {/* Custom Icon từ Figma */}
      {renderIcon(item.id)}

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
  label: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body04,
    lineHeight: FontSizes.body04 * 1.43,
    color: HomeColors.neutralN09,
    textAlign: 'center',
  },
});

