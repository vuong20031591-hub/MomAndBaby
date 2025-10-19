/**
 * Home Screen Constants
 * Colors, spacing, và utility functions
 */

import { Dimensions } from 'react-native';

// Base width for scaling (iPhone 14 Pro width)
const BASE_WIDTH = 393;
// Fixed screen dimensions for iPhone 17 Pro Max to prevent layout jumping
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Scale size based on screen width
 */
export const scaleSize = (size: number): number => {
  return (size * SCREEN_WIDTH) / BASE_WIDTH;
};

/**
 * Responsive breakpoints
 */
export const Breakpoints = {
  small: 320,   // iPhone SE
  medium: 375,  // iPhone 12 mini
  large: 393,   // iPhone 14 Pro (base)
  xlarge: 414,  // iPhone 14 Pro Max
  xxlarge: 428, // iPhone 14 Plus
  xxxlarge: 460, // iPhone 17 Pro Max and larger
} as const;

/**
 * Get responsive value based on screen width
 */
export const getResponsiveValue = (values: {
  small?: number;
  medium?: number;
  large: number;
  xlarge?: number;
  xxlarge?: number;
  xxxlarge?: number;
}): number => {
  const currentWidth = SCREEN_WIDTH;
  if (currentWidth <= Breakpoints.small) {
    return scaleSize(values.small ?? values.large);
  } else if (currentWidth <= Breakpoints.medium) {
    return scaleSize(values.medium ?? values.large);
  } else if (currentWidth <= Breakpoints.large) {
    return scaleSize(values.large);
  } else if (currentWidth <= Breakpoints.xlarge) {
    return scaleSize(values.xlarge ?? values.large);
  } else if (currentWidth <= Breakpoints.xxlarge) {
    return scaleSize(values.xxlarge ?? values.xlarge ?? values.large);
  } else {
    return scaleSize(values.xxxlarge ?? values.xxlarge ?? values.xlarge ?? values.large);
  }
};

/**
 * Cached responsive positioning for week labels to prevent layout jumping
 */
const createWeekLabelPositioning = () => {
  const baseTop = 370;
  const baseCenterOffset = 10;
  const baseLeftOffset = 120;

  return {
    top: getResponsiveValue({
      small: baseTop - 5,
      medium: baseTop,
      large: baseTop,
      xlarge: baseTop + 2,
      xxlarge: baseTop + 5,
      xxxlarge: baseTop + 8,
    }),
    centerTranslateX: getResponsiveValue({
      small: baseCenterOffset - 2,
      medium: baseCenterOffset,
      large: baseCenterOffset,
      xlarge: baseCenterOffset + 1,
      xxlarge: baseCenterOffset + 2,
      xxxlarge: baseCenterOffset + 3,
    }),
    leftTranslateX: getResponsiveValue({
      small: baseLeftOffset - 10,
      medium: baseLeftOffset - 5,
      large: baseLeftOffset,
      xlarge: baseLeftOffset + 5,
      xxlarge: baseLeftOffset + 10,
      xxxlarge: baseLeftOffset + 15,
    }),
    leftPosition: (() => {
      const currentWidth = SCREEN_WIDTH;
      if (currentWidth <= Breakpoints.small) return currentWidth * 0.58;
      if (currentWidth <= Breakpoints.medium) return currentWidth * 0.60;
      if (currentWidth <= Breakpoints.large) return currentWidth * 0.62;
      if (currentWidth <= Breakpoints.xlarge) return currentWidth * 0.63;
      if (currentWidth <= Breakpoints.xxlarge) return currentWidth * 0.64;
      return currentWidth * 0.65;
    })(),
  };
};

// Cache the positioning to prevent re-calculation
export const WEEK_LABEL_POSITIONING = createWeekLabelPositioning();
export const getWeekLabelPositioning = () => WEEK_LABEL_POSITIONING;

/**
 * Cached responsive values for common UI elements to prevent layout jumping
 */
export const CachedResponsiveValues = {
  weekNavigationTop: getResponsiveValue({
    small: 313,
    medium: 316,
    large: 318,
    xlarge: 320,
    xxlarge: 323,
    xxxlarge: 327,
  }),
  weekLabelFontSize: getResponsiveValue({
    small: 11,
    medium: 12,
    large: 12,
    xlarge: 13,
    xxlarge: 14,
    xxxlarge: 15,
  }),
  weekLabelDateTop: getResponsiveValue({
    small: 288,
    medium: 291,
    large: 293,
    xlarge: 295,
    xxlarge: 298,
    xxxlarge: 302,
  }),
  weekLabelDateFontSize: getResponsiveValue({
    small: 13,
    medium: 14,
    large: 14,
    xlarge: 15,
    xxlarge: 16,
    xxxlarge: 17,
  }),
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
  buttonSize: scaleSize(48),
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
  labelFontSize: scaleSize(11), // Giảm từ 12 -> 11 để "Marketplace" vừa đủ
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

