/**
 * Onboarding Constants
 * Các hằng số cho màn hình onboarding
 */

import type { OnboardingSlideData } from '@/types/onboarding';
import { Dimensions } from 'react-native';

// Màu sắc từ Figma design
export const OnboardingColors = {
  primary: '#FF5256',
  darkBackground: '#131520',
  white: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#949BA7',
  gradient: ['#FF9799', '#FF5256'],
} as const;

// Kích thước
export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Design dimensions từ Figma
export const DESIGN_WIDTH = 393;
export const DESIGN_HEIGHT = 852;

// Scale factor để responsive
export const SCALE_WIDTH = SCREEN_WIDTH / DESIGN_WIDTH;
export const SCALE_HEIGHT = SCREEN_HEIGHT / DESIGN_HEIGHT;

// Helper function để scale dimensions
export const scaleSize = (size: number): number => {
  return Math.round(size * SCALE_WIDTH);
};

// Logo dimensions từ Figma
export const LOGO_WIDTH = 250;
export const LOGO_HEIGHT = 57;

// Spacing
export const Spacing = {
  xs: scaleSize(8),
  sm: scaleSize(16),
  md: scaleSize(24),
  lg: scaleSize(32),
  xl: scaleSize(48),
  xxl: scaleSize(64),
} as const;

// Border radius
export const BorderRadius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
} as const;

// Onboarding slides data
export const ONBOARDING_SLIDES: OnboardingSlideData[] = [
  {
    id: '1',
    title: '',
    description: '',
    backgroundColor: OnboardingColors.primary,
  },
  {
    id: '2',
    title: 'Lắng Nghe tri thức\nkhơi nguồn Trí Tuệ',
    description: 'Mỗi cuốn sách mới là một thế giới mới,\nbạn đã sẵn sàng khám phá chưa?',
    backgroundColor: OnboardingColors.darkBackground,
  },
];

// AsyncStorage keys
export const STORAGE_KEYS = {
  HAS_COMPLETED_ONBOARDING: '@aubook:hasCompletedOnboarding',
  LAST_VIEWED_SLIDE: '@aubook:lastViewedSlide',
} as const;

// Animation durations
export const AnimationDuration = {
  fast: 200,
  normal: 300,
  slow: 500,
} as const;

