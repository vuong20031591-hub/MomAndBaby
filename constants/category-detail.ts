/**
 * Category Detail Constants
 */

import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Scale function
export const scaleSize = (size: number): number => {
  const baseWidth = 393;
  return (SCREEN_WIDTH / baseWidth) * size;
};

/**
 * Colors
 */
export const CategoryDetailColors = {
  primary: '#FF5256',
  background: '#FFFFFF',
  textPrimary: '#0D0D0D',
  textSecondary: '#666666',
  error: '#FF5256',
  gradientStart: 'rgba(255, 217, 204, 1)',
  gradientEnd: 'rgba(255, 217, 204, 0)',
  gradientBottomStart: 'rgba(255, 255, 255, 0)',
  gradientBottomEnd: 'rgba(255, 255, 255, 1)',
  headerBackground: '#F7F7F7',
};

/**
 * Spacing
 */
export const CategoryDetailSpacing = {
  headerPaddingTop: 59,
  headerPaddingHorizontal: 16,
  titleTop: 189,
  titleHorizontal: 48,
  contentTop: 272,
  contentHorizontal: 16,
  articleGap: 16,
};

/**
 * Dimensions
 */
export const CategoryDetailDimensions = {
  headerHeight: 220,
  gradientTopHeight: 96,
  gradientBottomHeight: 129,
  gradientBottomTop: 91,
  thumbnailSize: 78,
  iconSize: 24,
  headerButtonSize: 40,
};

/**
 * Border Radius
 */
export const CategoryDetailBorderRadius = {
  thumbnail: 16,
  headerButton: 100,
};

/**
 * Font Sizes
 */
export const CategoryDetailFontSizes = {
  title: 20,
  articleTitle: 14,
  articleDescription: 14,
};

/**
 * Text Content
 */
export const CategoryDetailText = {
  defaultTitle: 'Cẩm nang',
};

