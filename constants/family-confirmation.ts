import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 393; // iPhone 14 Pro width from Figma

export const scaleSize = (size: number) => (SCREEN_WIDTH / BASE_WIDTH) * size;

export const FamilyConfirmationColors = {
  white: '#FFFFFF',
  black: '#0D0D0D',
  neutralMain: '#576375',
  neutralLight: '#F7F7F7',
  primaryMain: '#FF5256',
  successBg: 'rgba(91, 227, 22, 0.2)',
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
};

export const FontSizes = {
  title: scaleSize(20),
  body: scaleSize(16),
  subtitle: scaleSize(16),
};

export const Spacing = {
  xs: scaleSize(8),
  sm: scaleSize(12),
  md: scaleSize(16),
  lg: scaleSize(24),
  xl: scaleSize(32),
};

export const BorderRadius = {
  sm: scaleSize(4),
  md: scaleSize(8),
  lg: scaleSize(12),
  full: scaleSize(100),
};

export const FamilyConfirmationText = {
  title: 'Gửi yêu cầu thành công',
  description:
    'Chúng tôi đã gửi yêu cầu kết nối đến mẹ bầu.\nBạn sẽ nhận được thông báo ngay khi mẹ bầu đồng ý.',
  countdown: 'Hệ thống tự động vào trang chủ\nsau {seconds} giây',
  homeButton: 'Vào trang chủ',
  loginButton: 'Quay lại đăng nhập',
};

