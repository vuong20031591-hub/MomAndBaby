/**
 * Select Account Constants
 */

import type { AccountOption } from '@/types/select-account';
import { Dimensions } from 'react-native';

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const DESIGN_WIDTH = 393;
export const SCALE_WIDTH = SCREEN_WIDTH / DESIGN_WIDTH;

export const scaleSize = (size: number): number => {
  return Math.round(size * SCALE_WIDTH);
};

export const SelectAccountColors = {
  white: '#FFFFFF',
  black: '#0D0D0D',
  primary: '#FF5256',
  primaryLight: '#FFF4F0',
  yellowLight: '#FFFDF0',
  yellowDark: '#D59901',
  yellowGradientStart: '#FCA527',
  yellowGradientEnd: '#FCA527',
  neutral: '#576375',
  neutralLight: '#F7F7F7',
  gradient: ['#FF9799', '#FF5256'],
  topGradient: ['#FFD9CC', '#FFFFFF'],
} as const;

export const ACCOUNT_OPTIONS: AccountOption[] = [
  {
    id: 'pregnant',
    title: 'Mẹ bầu',
    description: 'Dành cho mẹ bầu muốn theo dõi thai kỳ, nhận cẩm nang chăm sóc sức khỏe hằng tuần.',
    backgroundColor: SelectAccountColors.primaryLight,
    textColor: SelectAccountColors.primary,
    hasBackgroundImage: false,
  },
  {
    id: 'family',
    title: 'Gia đình',
    description: 'Dành cho bố, người thân\nmuốn đồng hành, nhắc nhở lịch khám và hỗ trợ mẹ bầu.',
    backgroundColor: SelectAccountColors.yellowLight,
    textColor: SelectAccountColors.yellowDark,
    hasBackgroundImage: true,
    backgroundImage: require('@/assets/images/select-account/family-background.png'),
  },
];

