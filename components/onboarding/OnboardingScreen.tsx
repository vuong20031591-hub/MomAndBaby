/**
 * OnboardingScreen Component
 * Main container cho onboarding flow với swiper, pagination và button
 */

import {
    BorderRadius,
    ONBOARDING_SLIDES,
    OnboardingColors,
    scaleSize,
    SCREEN_WIDTH,
    Spacing,
} from '@/constants/onboarding';
import { setLastViewedSlide, setOnboardingCompleted } from '@/utils/onboarding-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { OnboardingSlide } from './OnboardingSlide';

interface OnboardingScreenState {
  currentIndex: number;
}

export class OnboardingScreen extends Component<{}, OnboardingScreenState> {
  private scrollViewRef = React.createRef<ScrollView>();

  constructor(props: {}) {
    super(props);
    this.state = {
      currentIndex: 0,
    };
  }

  handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);

    if (index !== this.state.currentIndex) {
      this.setState({ currentIndex: index });
      setLastViewedSlide(index);
    }
  };

  handleNext = () => {
    const { currentIndex } = this.state;
    const nextIndex = currentIndex + 1;

    if (nextIndex < ONBOARDING_SLIDES.length) {
      this.scrollViewRef.current?.scrollTo({
        x: nextIndex * SCREEN_WIDTH,
        animated: true,
      });
    } else {
      this.handleGetStarted();
    }
  };

  handleSkip = () => {
    this.handleGetStarted();
  };

  handleGetStarted = async () => {
    await setOnboardingCompleted();
    router.replace('/select-account');
  };

  render() {
    const { currentIndex } = this.state;
    const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;
    const backgroundColor = ONBOARDING_SLIDES[currentIndex]?.backgroundColor || OnboardingColors.primary;

    return (
      <View style={[styles.container, { backgroundColor }]}>
        <StatusBar barStyle="light-content" backgroundColor={backgroundColor} />

        {/* Slides */}
        <ScrollView
          ref={this.scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={this.handleScroll}
          scrollEventThrottle={16}
          bounces={false}
          style={styles.scrollView}>
          {ONBOARDING_SLIDES.map((slide, index) => (
            <OnboardingSlide key={slide.id} data={slide} index={index} />
          ))}
        </ScrollView>

        {/* Bottom Section: Pagination + Buttons */}
        {isLastSlide && (
          <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.bottomContainer}>
            {/* Pagination Dots */}
            <View style={styles.paginationContainer}>
              {ONBOARDING_SLIDES.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === currentIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>

            {/* Get Started Button with Gradient */}
            <TouchableOpacity
              onPress={this.handleGetStarted}
              style={styles.buttonContainer}
              activeOpacity={0.8}>
              <LinearGradient
                colors={OnboardingColors.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}>
                <Text style={styles.buttonText}>Bắt đầu!</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginQuestion}>Bạn đã có tài khoản?</Text>
              <TouchableOpacity onPress={this.handleGetStarted}>
                <Text style={styles.loginLink}>Đăng nhập</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Home Indicator (iOS style) */}
        <View style={styles.homeIndicatorContainer}>
          <View style={styles.homeIndicator} />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: scaleSize(50),
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    gap: Spacing.lg,
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scaleSize(8),
  },
  paginationDot: {
    width: scaleSize(8),
    height: scaleSize(8),
    borderRadius: scaleSize(4),
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: scaleSize(4),
  },
  paginationDotActive: {
    width: scaleSize(24),
    backgroundColor: OnboardingColors.white,
  },
  buttonContainer: {
    width: '100%',
  },
  gradientButton: {
    paddingVertical: scaleSize(16),
    paddingHorizontal: scaleSize(32),
    borderRadius: scaleSize(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: scaleSize(20),
    fontWeight: '600',
    color: OnboardingColors.white,
  },
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(4),
  },
  loginQuestion: {
    fontSize: scaleSize(16),
    fontWeight: '400',
    color: OnboardingColors.textSecondary,
  },
  loginLink: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: OnboardingColors.primary,
    letterSpacing: 0.15,
  },
  homeIndicatorContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: scaleSize(21),
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeIndicator: {
    width: scaleSize(139),
    height: scaleSize(5),
    borderRadius: BorderRadius.full,
    backgroundColor: OnboardingColors.white,
  },
});

