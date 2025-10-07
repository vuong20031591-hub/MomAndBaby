/**
 * OnboardingSlide Component
 * Component cho mỗi slide trong onboarding flow
 */

import { OnboardingColors, SCREEN_WIDTH, Spacing, scaleSize } from '@/constants/onboarding';
import type { OnboardingSlideData } from '@/types/onboarding';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { OnboardingLogo } from './OnboardingLogo';

interface OnboardingSlideProps {
  data: OnboardingSlideData;
  index: number;
}

export class OnboardingSlide extends React.PureComponent<OnboardingSlideProps> {
  renderSlide1() {
    const { data } = this.props;
    return (
      <View style={[styles.container, { backgroundColor: data.backgroundColor }]}>
        {/* Logo Section - Centered */}
        <View style={styles.logoContainerCentered}>
          <OnboardingLogo animated={true} />
        </View>
      </View>
    );
  }

  renderSlide2() {
    const { data } = this.props;

    // Split title để highlight "Lắng Nghe" và "Trí Tuệ"
    const renderTitle = () => {
      return (
        <Text style={styles.titleSlide2}>
          <Text style={styles.titleHighlight}>Lắng Nghe</Text>
          <Text> tri thức{'\n'}khơi nguồn </Text>
          <Text style={styles.titleHighlight}>Trí Tuệ</Text>
        </Text>
      );
    };

    return (
      <View style={[styles.container, { backgroundColor: data.backgroundColor }]}>
        {/* Background Image */}
        <ImageBackground
          source={require('@/assets/images/onboarding/slide2-background.png')}
          style={styles.backgroundImage}
          resizeMode="cover">
          {/* Gradient Overlay */}
          <LinearGradient
            colors={['rgba(18, 20, 26, 0)', 'rgba(18, 20, 26, 1)']}
            locations={[0, 0.34]}
            style={styles.gradientOverlay}
          />
        </ImageBackground>

        {/* Content Section */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(600)}
          style={styles.contentContainerSlide2}>
          {renderTitle()}
          <Text style={styles.descriptionSlide2}>{data.description}</Text>
        </Animated.View>
      </View>
    );
  }

  render() {
    const { index } = this.props;

    if (index === 0) {
      return this.renderSlide1();
    } else {
      return this.renderSlide2();
    }
  }
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    flex: 1,
  },
  // Slide 1 styles
  logoContainerCentered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Slide 2 styles
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(652),
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: scaleSize(243),
  },
  contentContainerSlide2: {
    position: 'absolute',
    bottom: scaleSize(200),
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    gap: Spacing.md,
  },
  titleSlide2: {
    fontSize: scaleSize(32),
    fontWeight: '600',
    color: OnboardingColors.textPrimary,
    textAlign: 'center',
    lineHeight: scaleSize(40),
    letterSpacing: 0.15,
  },
  titleHighlight: {
    color: OnboardingColors.primary,
  },
  descriptionSlide2: {
    fontSize: scaleSize(14),
    fontWeight: '400',
    color: OnboardingColors.textSecondary,
    textAlign: 'center',
    lineHeight: scaleSize(20),
  },
});

