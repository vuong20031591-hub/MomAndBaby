/**
 * OnboardingLogo Component
 * Hiển thị logo Aubook với animation
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { LOGO_WIDTH, LOGO_HEIGHT, scaleSize } from '@/constants/onboarding';

interface OnboardingLogoProps {
  animated?: boolean;
  style?: any;
}

export class OnboardingLogo extends React.PureComponent<OnboardingLogoProps> {
  render() {
    const { animated = true, style } = this.props;

    if (animated) {
      return <AnimatedLogo style={style} />;
    }

    return <StaticLogo style={style} />;
  }
}

// Static Logo Component
const StaticLogo: React.FC<{ style?: any }> = ({ style }) => {
  return (
    <View style={[styles.container, style]}>
      <Image
        source={require('@/assets/images/onboarding/logo-complete.svg')}
        style={styles.logo}
        contentFit="contain"
        priority="high"
      />
    </View>
  );
};

// Animated Logo Component
const AnimatedLogo: React.FC<{ style?: any }> = ({ style }) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Scale animation
    scale.value = withSequence(
      withSpring(1.2, { damping: 10, stiffness: 100 }),
      withSpring(1, { damping: 15, stiffness: 150 })
    );

    // Opacity animation
    opacity.value = withDelay(100, withSpring(1, { damping: 20 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View style={[styles.container, animatedStyle, style]}>
      <Image
        source={require('@/assets/images/onboarding/logo-complete.svg')}
        style={styles.logo}
        contentFit="contain"
        priority="high"
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: scaleSize(LOGO_WIDTH),
    height: scaleSize(LOGO_HEIGHT),
  },
});

