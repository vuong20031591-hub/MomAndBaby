import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 393; // iPhone 14 Pro width from Figma

export const scaleSize = (size: number) => (SCREEN_WIDTH / BASE_WIDTH) * size;

export const FindMotherAccountColors = {
  white: '#FFFFFF',
  black: '#0D0D0D',
  neutralMain: '#576375',
  neutralLight: '#F7F7F7',
  primaryMain: '#FF5256',
  primaryLight: '#FFF4F0',
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
};

export const FontSizes = {
  title: scaleSize(20),
  body: scaleSize(16),
  bodySmall: scaleSize(14),
  subtitle: scaleSize(16),
};

export const Spacing = {
  xs: scaleSize(4),
  sm: scaleSize(8),
  md: scaleSize(16),
  lg: scaleSize(24),
  xl: scaleSize(32),
};

export const BorderRadius = {
  sm: scaleSize(4),
  md: scaleSize(8),
  lg: scaleSize(12),
  avatar: scaleSize(14.22),
  full: scaleSize(100),
};

export const FindMotherAccountText = {
  title: 'Đã tìm thấy tài khoản của mẹ bầu',
  description: 'Hãy gửi lời kết nối để đồng hành cùng mẹ trong hành trình thai kỳ nhé!',
  sendButton: 'Gửi yêu cầu',
  note: 'Thông tin của bạn và mẹ bầu được bảo mật.\nChỉ khi mẹ bầu đồng ý, bạn mới có thể xem thông tin thai kỳ.',
};

