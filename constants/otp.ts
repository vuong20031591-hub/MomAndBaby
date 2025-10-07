/**
 * OTP Screen Constants
 * Colors, spacing, and utility functions for OTP verification screen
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
 * Color palette for OTP screen
 */
export const OTPColors = {
  // Primary colors
  primary: '#FF5256',
  primaryLight: '#FF9799',
  
  // Gradient
  gradient: ['#FF9799', '#FF5256'],
  topGradient: ['#FFD9CC', '#FFFFFF'],
  
  // Neutral colors
  neutral: '#576375',
  neutralLight: '#F7F7F7',
  neutralBorder: '#DEE0E4',
  neutralGray: '#949BA7',
  neutralDisabled: '#F0F0F1',
  
  // Black & White
  white: '#FFFFFF',
  black: '#0D0D0D',
  
  // Gray
  gray300: '#A0A0A0',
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
  xxxl: scaleSize(80),
};

/**
 * Border radius values
 */
export const BorderRadius = {
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(12),
  lg: scaleSize(16),
  xl: scaleSize(24),
  full: 100,
};

/**
 * Font sizes
 */
export const FontSizes = {
  xs: scaleSize(10),
  sm: scaleSize(12),
  md: scaleSize(14),
  base: scaleSize(15),
  lg: scaleSize(16),
  xl: scaleSize(20),
  xxl: scaleSize(32),
};

