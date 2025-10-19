/**
 * Handbook Constants
 * Colors, spacing, và data cho trang Cẩm nang
 */

import type { Category } from '@/types/handbook';

// Colors
export const HandbookColors = {
  // Primary
  primary: '#FF5256',
  primaryLight: '#FF9799',
  
  // Gradient
  gradient: ['#FF9799', '#FF5256'] as const,
  topGradient: ['#FFD9CC', '#FFFFFF'] as const,
  
  // Neutral
  white: '#FFFFFF',
  black: '#0D0D0D',
  neutralMain: '#576375',
  neutralN01: '#F7F7F7',
  neutralN02: '#E8E8E8',
  
  // Status
  error: '#FF5256',
  
  // Overlay
  imageOverlay: 'rgba(0, 0, 0, 0.4)',
};

// Typography
export const Typography = {
  title: {
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  body02: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  body03: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  body04: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  subtitle04: {
    fontSize: 14,
    fontWeight: '700' as const,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// Layout
export const Layout = {
  headerHeight: 109,
  searchBarHeight: 40,
  categoryCardWidth: 172,
  categoryCardHeight: 96,
  categoryCardBorderRadius: 8,
};

// Category Images Mapping (categoryId -> local image)
export const CATEGORY_IMAGES: Record<string, any> = {
  '1': require('@/assets/images/handbook/category-thai-nhi-5de114.png'),
  '2': require('@/assets/images/handbook/category-dinh-duong.png'),
  '3': require('@/assets/images/handbook/category-sinh-no.png'),
  '4': require('@/assets/images/handbook/category-van-de.png'),
  '5': require('@/assets/images/handbook/category-thay-doi.png'),
  '6': require('@/assets/images/handbook/category-kham-thai.png'),
  '7': require('@/assets/images/handbook/category-thai-giao.png'),
  '8': require('@/assets/images/handbook/category-van-de.png'), // TODO: Add category-sau-sinh.png
};

// Categories Data
export const CATEGORIES: Category[] = [
  // Row 1
  {
    id: '1',
    title: 'Thai nhi theo tuần',
    image: CATEGORY_IMAGES['1'],
    description: 'Theo dõi sự phát triển của thai nhi qua từng tuần',
  },
  {
    id: '5',
    title: 'Thay đổi của mẹ',
    image: CATEGORY_IMAGES['5'],
    description: 'Những thay đổi trong thai kỳ',
  },
  {
    id: '2',
    title: 'Dinh dưỡng',
    image: CATEGORY_IMAGES['2'],
    description: 'Chế độ dinh dưỡng cho mẹ bầu',
  },
  {
    id: '6',
    title: 'Khám thai',
    image: CATEGORY_IMAGES['6'],
    description: 'Lịch khám thai và các xét nghiệm',
  },
  // Row 2
  {
    id: '3',
    title: 'Sinh nở',
    image: CATEGORY_IMAGES['3'],
    description: 'Kiến thức về quá trình sinh nở',
  },
  {
    id: '7',
    title: 'Thai giáo',
    image: CATEGORY_IMAGES['7'],
    description: 'Thai giáo và giao tiếp với bé',
  },
  {
    id: '4',
    title: 'Các vấn đề\nthường gặp',
    image: CATEGORY_IMAGES['4'],
    description: 'Giải đáp các vấn đề thường gặp',
  },
];

// Description text
export const DESCRIPTION_TEXT = 'Kho kiến thức được sắp xếp theo tuần thai và chủ đề, giúp mẹ tự tin chăm sóc bản thân và bé yêu.';

// Search placeholder
export const SEARCH_PLACEHOLDER = 'Mẹ bầu tìm gì hôm nay?';

