/**
 * Constants for LoginScreen
 * Màn hình đăng nhập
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
export const LoginColors = {
  // Primary colors
  primaryMain: '#FF5256',
  
  // Gradient
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
  
  // Neutral colors
  neutralMain: '#576375',
  neutralLight: '#F7F7F7',
  neutralBorder: '#DEE0E4',
  neutralText: '#949BA7',
  
  // B&W colors
  white: '#FFFFFF',
  black: '#0D0D0D',
  
  // Social colors
  googleRed: '#E33629',
  googleYellow: '#F8BD00',
  googleBlue: '#587DBD',
  googleGreen: '#319F43',
};

/**
 * Font sizes
 */
export const FontSizes = {
  title: 20,
  subtitle: 16,
  body: 16,
  bodySmall: 14,
  button: 20,
};

/**
 * Spacing
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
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
export const LoginText = {
  title: 'Ứng dụng vẹn toàn\ncho hành trình làm mẹ',
  description: 'Sức khỏe thai kỳ, Chăm sóc trẻ sơ sinh, Giáo dục sớm cho con,...',
  phoneLabel: 'Số điện thoại',
  passwordLabel: 'Mật khẩu',
  rememberPassword: 'Ghi nhớ mật khẩu',
  forgotPassword: 'Quên mật khẩu?',
  loginButton: 'Đăng nhập',
  orLoginWith: 'hoặc đăng nhập với',
  googleButton: 'Tiếp tục Google',
  appleButton: 'Tiếp tục với Apple',
  privacyText: 'Bằng việc tiếp tục, bạn đồng ý với Điều khoản sử dụng và Chính sách bảo mật của TenApp',
  noAccount: 'Bạn chưa có tài khoản?',
  signupLink: 'Đăng ký',
};

