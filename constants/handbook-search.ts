/**
 * Handbook Search Constants
 */

// Colors
export const HandbookSearchColors = {
  background: '#FFFFFF',
  textPrimary: '#0D0D0D',
  textSecondary: '#576375',
  neutralN01: '#F7F7F7',
  neutralMain: '#576375',
  primary: '#FF5256',
  tagBackground: '#D9D9D9',
};

// Spacing
export const HandbookSearchSpacing = {
  headerPaddingTop: 59,
  headerPaddingHorizontal: 16,
  headerGap: 8,
  categoryPaddingHorizontal: 16,
  categoryPaddingTop: 131,
  categoryGap: 16,
  categoryRowGap: 8,
  articlePaddingHorizontal: 16,
  articlePaddingTop: 427,
  articleGap: 16,
};

// Border Radius
export const HandbookSearchBorderRadius = {
  searchBar: 8,
  iconButton: 100,
  thumbnail: 16,
  tag: 24,
};

// Font Sizes
export const HandbookSearchFontSizes = {
  searchPlaceholder: 16,
  searchButton: 16,
  tagText: 14,
  sectionTitle: 16,
  articleTitle: 14,
  articleDescription: 14,
};

// Text
export const HandbookSearchText = {
  searchPlaceholder: 'Tìm kiếm sách, tác giả,...',
  searchButton: 'Tìm',
  sectionTitle: 'Bài viết nổi bật',
};

// Dimensions
export const HandbookSearchDimensions = {
  screenWidth: 393,
  screenHeight: 852,
  iconSize: 24,
  tagIconSize: 48,
  thumbnailSize: 78,
};

// Scale function
export const scaleSize = (size: number): number => {
  const baseWidth = 393;
  const screenWidth = require('react-native').Dimensions.get('window').width;
  return (size * screenWidth) / baseWidth;
};

