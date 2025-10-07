/**
 * Constants for NotFoundAccountScreen
 * Màn hình không tìm thấy tài khoản mẹ bầu
 */

import { Dimensions } from 'react-native';

// Base dimensions for scaling (iPhone 14 Pro)
const BASE_WIDTH = 393;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Scale size based on screen width
 */
export const scaleSize = (size: number): number => {
  return (SCREEN_WIDTH / BASE_WIDTH) * size;
};

/**
 * Colors
 */
export const NotFoundAccountColors = {
  // Primary colors
  primaryMain: '#FF5256',
  primaryLight: 'rgba(255, 82, 86, 0.2)',
  
  // Gradient
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
  
  // Neutral colors
  neutralMain: '#576375',
  neutralLight: '#F7F7F7',
  
  // B&W colors
  white: '#FFFFFF',
  black: '#0D0D0D',
};

/**
 * Font sizes
 */
export const FontSizes = {
  title: 20,
  body: 16,
};

/**
 * Spacing
 */
export const Spacing = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 32,
};

/**
 * Border radius
 */
export const BorderRadius = {
  sm: 8,
  full: 100,
};

/**
 * Text content
 */
export const NotFoundAccountText = {
  title: 'Mẹ bầu chưa "có mặt" ở đây!',
  description: 'Hãy kiểm tra lại số điện thoại hoặc rủ mẹ bầu đăng ký ứng dụng để cùng kết nối nhé.',
  retryButton: 'Nhập lại số điện thoại',
  laterButton: 'Để sau',
};

