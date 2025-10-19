/**
 * Create Post Constants
 * Colors, spacing, typography, and text for Create Post screen
 */

// Colors
export const CreatePostColors = {
  // Background
  gradientStart: '#FFD9CC',
  gradientEnd: '#FFFFFF',
  background: '#FFFFFF',
  
  // Text
  textPrimary: '#0D0D0D',
  textSecondary: '#576375',
  textPlaceholder: '#576375',
  
  // Button
  buttonGradient: ['#FF9799', '#FF5256'] as const,
  buttonText: '#FFFFFF',
  
  // Neutral
  neutralN01: '#F7F7F7',
  neutralMain: '#576375',
  
  // Shadow
  shadow: 'rgba(112, 144, 176, 0.1)',
};

// Spacing
export const CreatePostSpacing = {
  headerPaddingTop: 59,
  headerPaddingHorizontal: 16,
  contentPaddingHorizontal: 16,
  contentPaddingTop: 115,
  userInfoGap: 12,
  toolbarPaddingVertical: 16,
  toolbarPaddingHorizontal: 16,
  toolbarPaddingBottom: 34,
  toolbarGap: 16,
  iconPadding: 10,
  buttonPaddingVertical: 12,
  buttonPaddingHorizontal: 32,
  userInfoVerticalGap: 4,
};

// Border Radius
export const CreatePostBorderRadius = {
  screen: 24,
  avatar: 60,
  iconButton: 100,
  button: 8,
};

// Font Sizes
export const CreatePostFontSizes = {
  title: 20,
  userName: 18,
  subtitle: 14,
  placeholder: 16,
  button: 16,
};

// Text Content
export const CreatePostText = {
  title: 'Thêm bài viết',
  userName: 'Nguyễn Văn A',
  subtitle: 'Chia sẻ hoặc đặt câu hỏi',
  placeholder: 'Viết chia sẻ hoặc đặt câu hỏi....',
  buttonText: 'Đăng',
};

// Dimensions
export const CreatePostDimensions = {
  screenWidth: 393,
  screenHeight: 852,
  headerHeight: 96,
  avatarSize: 48,
  iconSize: 24,
  toolbarHeight: 94,
};

// Scale function for responsive design
export const scaleSize = (size: number): number => {
  const baseWidth = 393;
  const screenWidth = require('react-native').Dimensions.get('window').width;
  return (size * screenWidth) / baseWidth;
};

