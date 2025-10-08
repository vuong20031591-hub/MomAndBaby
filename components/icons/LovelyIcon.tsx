/**
 * Lovely Icon Component (Heart)
 * Used for "Mẹ bầu" tab
 */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';

interface LovelyIconProps {
  size: number;
  color: string;
  focused: boolean;
}

export const LovelyIcon: React.FC<LovelyIconProps> = ({ size, color, focused }) => {
  return (
    <Ionicons
      name={focused ? 'heart' : 'heart-outline'}
      size={size}
      color={focused ? '#FFFFFF' : color}
    />
  );
};

