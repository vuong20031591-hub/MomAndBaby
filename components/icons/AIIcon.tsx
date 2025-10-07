/**
 * AI Icon Component
 * Custom icon giống với Figma design (Trợ lý AI)
 */

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface AIIconProps {
  size?: number;
  color?: string;
  focused?: boolean;
}

export const AIIcon: React.FC<AIIconProps> = ({
  size = 24,
  color = '#576375',
  focused = false
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Sparkle/Star icon for AI */}
      <Path
        d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
        fill={color}
        opacity={focused ? 1 : 0.4}
      />
      <Path
        d="M18 14L18.75 16.25L21 17L18.75 17.75L18 20L17.25 17.75L15 17L17.25 16.25L18 14Z"
        fill={color}
      />
      <Path
        d="M6 14L6.75 16.25L9 17L6.75 17.75L6 20L5.25 17.75L3 17L5.25 16.25L6 14Z"
        fill={color}
        opacity={focused ? 1 : 0.4}
      />
    </Svg>
  );
};

