/**
 * Constants for SocialPhoneScreen
 * Màn hình nhập số điện thoại sau khi đăng nhập bằng Google/Apple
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
export const SocialPhoneColors = {
  // Primary colors
  primaryMain: '#FF5256',
  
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
  button: 16,
};

/**
 * Spacing
 */
export const Spacing = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 24,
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
export const SocialPhoneText = {
  title: 'Nhập số điện thoại',
  subtitle: 'Số điện thoại của bạn là gì?',
  phoneLabel: 'Số điện thoại',
  submitButton: 'Gửi mã xác thực OTP',

  // Description for pregnant role (mẹ bầu) - node-id=50-31859
  pregnantDescription: `Số điện thoại của bạn sẽ dùng để:
• Xác thực tài khoản và bảo vệ quyền riêng tư của mẹ bầu.
• Giúp mẹ bầu nhận biết ai đang gửi lời mời kết nối.
• Cho phép bạn nhận thông báo về lịch khám, cẩm nang, và cập nhật thai kỳ.`,

  // Description for family role (gia đình) - node-id=50-31833
  familyDescription: `Số điện thoại của bạn sẽ dùng để:
• Xác thực tài khoản.
• Nhận thông báo quan trọng về thai kỳ.
• Làm mã chia sẻ để mời gia đình đồng hành cùng bạn.`,
};

