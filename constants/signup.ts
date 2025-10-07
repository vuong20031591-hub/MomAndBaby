/**
 * Signup Screen Constants
 * Các hằng số cho màn hình đăng ký
 */

import { Dimensions } from 'react-native';

// Screen dimensions
export const SCREEN_WIDTH = Dimensions.get('window').width;
export const SCREEN_HEIGHT = Dimensions.get('window').height;

// Scale function for responsive design
export const scaleSize = (size: number): number => {
  const baseWidth = 393; // iPhone 14 Pro width from Figma
  return (SCREEN_WIDTH / baseWidth) * size;
};

// Colors
export const SignupColors = {
  // Primary colors
  primary: '#FF5256',
  primaryLight: '#FFD9CC',
  
  // Neutral colors
  neutral: '#576375',
  neutralLight: '#F7F7F7',
  neutralBorder: '#DEE0E4',
  neutralSecondary: '#949BA7',
  
  // Black & White
  white: '#FFFFFF',
  black: '#0D0D0D',
  
  // Gradient
  gradient: ['#FF9799', '#FF5256'],
  topGradient: ['#FFD9CC', '#FFFFFF'],
} as const;

// Spacing
export const Spacing = {
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(16),
  lg: scaleSize(24),
  xl: scaleSize(32),
} as const;

// Border radius
export const BorderRadius = {
  sm: scaleSize(8),
  md: scaleSize(16),
  lg: scaleSize(24),
  full: scaleSize(100),
} as const;

