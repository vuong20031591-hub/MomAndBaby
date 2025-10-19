/**
 * Tick Circle Icon Component
 * Icon xác thực với gradient và animation
 */

import { FamilyConfirmationColors, scaleSize } from '@/constants/family-confirmation';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

interface TickCircleIconProps {
  size?: number;
}

export const TickCircleIcon: React.FC<TickCircleIconProps> = ({ size = 120 }) => {
  const scaledSize = scaleSize(size);
  const iconSize = scaledSize * 0.5; // Icon checkmark chiếm 50% của circle

  return (
    <Animated.View 
      entering={ZoomIn.duration(600).delay(200)}
      style={[styles.container, { width: scaledSize, height: scaledSize }]}
    >
      {/* Outer Circle với Gradient */}
      <LinearGradient
        colors={[FamilyConfirmationColors.gradient[0], FamilyConfirmationColors.gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.circle, { width: scaledSize, height: scaledSize, borderRadius: scaledSize / 2 }]}
      >
        {/* Checkmark Icon */}
        <Animated.View entering={FadeIn.duration(400).delay(600)}>
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <Path
              d="M7.5 12L10.5 15L16.5 9"
              stroke={FamilyConfirmationColors.white}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Animated.View>
      </LinearGradient>

      {/* Outer Ring (Optional - for extra depth) */}
      <View style={[styles.outerRing, { 
        width: scaledSize + scaleSize(16), 
        height: scaledSize + scaleSize(16),
        borderRadius: (scaledSize + scaleSize(16)) / 2,
      }]} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    // Shadow cho depth
    shadowColor: '#FF5256',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  outerRing: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255, 82, 86, 0.1)',
    zIndex: -1,
  },
});

