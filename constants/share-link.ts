import { Dimensions } from 'react-native';

// Base width for scaling (iPhone 14 Pro)
const BASE_WIDTH = 393;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const scaleSize = (size: number): number => {
  return (size * SCREEN_WIDTH) / BASE_WIDTH;
};

// Colors
export const ShareLinkColors = {
  white: '#FFFFFF',
  black: '#0D0D0D',
  neutralMain: '#576375',
  neutralLight: '#F7F7F7',
  primaryMain: '#FF5256',
  linkBlue: '#1877F2',
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
};

// Font Sizes
export const FontSizes = {
  title: scaleSize(20),
  subtitle: scaleSize(16),
  body: scaleSize(16),
  time: scaleSize(17),
};

// Spacing
export const Spacing = {
  xs: scaleSize(8),
  sm: scaleSize(12),
  md: scaleSize(16),
  lg: scaleSize(24),
  xl: scaleSize(32),
};

// Border Radius
export const BorderRadius = {
  sm: scaleSize(4),
  md: scaleSize(8),
  lg: scaleSize(24),
  full: scaleSize(100),
};

// Text
export const ShareLinkText = {
  title: 'Thật tuyệt vời!\nBạn đã sẵn sàng cho hành trình này',
  description: 'Đừng đi một mình – hãy mời bố, người thân cùng bạn bè chăm sóc bé yêu và san sẻ khoảnh khắc yêu thương ngay từ hôm nay.',
  linkLabel: 'Link mời người thân:',
  linkPlaceholder: 'tenapp.com/429hxdfonw6',
  copyButton: 'Sao chép',
  shareButton: 'Chia sẻ tới người thân',
  laterButton: 'Để sau',
};

