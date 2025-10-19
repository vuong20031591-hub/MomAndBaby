/**
 * Article Detail Constants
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
export const ArticleDetailColors = {
  background: '#FFFFFF',
  textPrimary: '#0D0D0D',
  textSecondary: '#576375',
  textTertiary: '#666666',
  gradientStart: 'rgba(255, 217, 204, 1)',
  gradientEnd: 'rgba(255, 255, 255, 1)',
  headerBackground: '#F7F7F7',
  categoryIconBg: '#D9D9D9',
  tagBorder: '#DEE0E4',
  divider: '#F0F0F1',
  primary: '#FF5256',
  error: '#FF5256',
  commentBg: '#F7F7F7',
};

/**
 * Spacing
 */
export const ArticleDetailSpacing = {
  headerPaddingTop: 59,
  headerPaddingHorizontal: 16,
  contentHorizontal: 17,
  contentTop: 123,
  sectionGap: 16,
  paragraphGap: 10,
  tagGap: 8,
  referenceGap: 4,
};

/**
 * Dimensions
 */
export const ArticleDetailDimensions = {
  gradientHeight: 96,
  headerButtonSize: 40,
  categoryIconSize: 20,
  imageHeight: 218,
  iconSize: 20,
  avatarSize: 40,
  emptyIconSize: 64,
};

/**
 * Border Radius
 */
export const ArticleDetailBorderRadius = {
  headerButton: 100,
  tag: 100,
  commentInput: 8,
};

/**
 * Font Sizes
 */
export const ArticleDetailFontSizes = {
  title: 24,
  heading1: 20,
  heading2: 16,
  paragraph: 16,
  category: 14,
  tag: 12,
  reference: 16,
  interaction: 16,
  button: 14,
};

/**
 * Text Content
 */
export const ArticleDetailText = {
  categoryPrefix: 'Chủ đề: ',
  referenceTitle: 'Nguồn tham khảo:',
  likeButton: 'Yêu thích',
  commentButton: 'Bình luận',
  shareButton: 'Chia sẻ',
  emptyComment: 'Chưa có bình luận nào',
  commentPlaceholder: 'Viết bình luận...',
};

