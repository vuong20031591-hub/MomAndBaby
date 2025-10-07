/**
 * Home Screen Constants
 * Colors, spacing, và utility functions
 */

import { Dimensions } from 'react-native';

// Base width for scaling (iPhone 14 Pro width)
const BASE_WIDTH = 393;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Scale size based on screen width
 */
export const scaleSize = (size: number): number => {
  return (size * SCREEN_WIDTH) / BASE_WIDTH;
};

/**
 * Color palette từ Figma
 */
export const HomeColors = {
  // Primary colors
  primary: '#FF5256',
  primaryLight: '#FF9799',
  primaryP01: '#FFF4F0',
  primaryP02: '#FFD9CC',
  primaryP04: '#FFA080',

  // Gradient
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
  headerGradient: ['rgba(255, 217, 204, 0.8)', 'rgba(255, 255, 255, 0)'] as const,

  // Neutral colors
  neutralMain: '#576375',
  neutralN01: '#F7F7F7',
  neutralN02: '#F0F0F1',
  neutralN03: '#DEE0E4',
  neutralN08: '#3B495E',
  neutralN09: '#1C2C45',

  // Black & White
  white: '#FFFFFF',
  black: '#0D0D0D',

  // Semantic colors
  greenMain: '#5BE316',
  redMain: '#F95C5C',

  // Quick Actions gradient
  quickActionGradient: ['#FFE5D9', '#FFD9CC'] as const,
} as const;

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
  xxxl: scaleSize(48),
} as const;

/**
 * Font sizes
 */
export const FontSizes = {
  caption: scaleSize(12),
  caption01: scaleSize(12),
  body: scaleSize(14),
  body01: scaleSize(20),
  body03: scaleSize(16),
  body04: scaleSize(14),
  bodyMedium: scaleSize(16),
  subtitle: scaleSize(18),
  subtitle03: scaleSize(16),
  subtitle04: scaleSize(14),
  title: scaleSize(20),
  large: scaleSize(24),
} as const;

/**
 * Border radius
 */
export const BorderRadius = {
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(12),
  lg: scaleSize(16),
  xl: scaleSize(24),
  full: scaleSize(100),
} as const;

/**
 * Header dimensions
 */
export const HeaderDimensions = {
  height: scaleSize(280),
  gradientHeight: scaleSize(200),
  illustrationWidth: scaleSize(300),
  illustrationHeight: scaleSize(250),
} as const;

/**
 * Week navigation
 */
export const WeekNavigation = {
  buttonSize: scaleSize(40),
  buttonSpacing: scaleSize(8),
  totalWeeks: 6,
} as const;

/**
 * Quick Actions
 */
export const QuickActions = {
  iconSize: scaleSize(48),
  gridColumns: 3,
  itemSpacing: scaleSize(12),
} as const;

/**
 * Community Feed
 */
export const CommunityFeed = {
  avatarSize: scaleSize(48),
  postImageHeight: scaleSize(200),
  cardSpacing: scaleSize(16),
} as const;

/**
 * Bottom Tab Bar
 */
export const TabBar = {
  height: scaleSize(80),
  iconSize: scaleSize(24),
  labelFontSize: scaleSize(12),
} as const;

/**
 * Shadow styles
 */
export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

