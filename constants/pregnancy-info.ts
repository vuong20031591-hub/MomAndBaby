/**
 * Pregnancy Info Screen Constants
 * Colors, spacing, and utility functions
 */

import { Dimensions } from 'react-native';

// Base width for scaling (iPhone 14 Pro width)
const BASE_WIDTH = 393;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Scale size based on screen width
 */
export const scaleSize = (size: number): number => {
  return (size * SCREEN_WIDTH) / BASE_WIDTH;
};

/**
 * Color palette
 */
export const PregnancyInfoColors = {
  // Primary colors
  primary: '#FF5256',
  primaryLight: '#FF9799',
  blue: '#1877F2',

  // Gradient
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,

  // Neutral colors
  neutral: '#576375',
  neutralLight: '#F7F7F7',

  // Black & White
  white: '#FFFFFF',
  black: '#0D0D0D',
};

/**
 * Spacing values
 */
export const Spacing = {
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(12),
  lg: scaleSize(16),
  xl: scaleSize(24),
  xxl: scaleSize(32),
};

/**
 * Border radius values
 */
export const BorderRadius = {
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(12),
  lg: scaleSize(16),
  full: 100,
};

/**
 * Font sizes
 */
export const FontSizes = {
  sm: scaleSize(14),
  md: scaleSize(16),
  xl: scaleSize(20),
};

