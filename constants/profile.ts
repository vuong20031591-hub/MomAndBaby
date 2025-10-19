/**
 * Profile Screen Constants
 */

import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Scale function
export const scaleSize = (size: number): number => {
  const baseWidth = 393;
  return (SCREEN_WIDTH / baseWidth) * size;
};

/**
 * Colors
 */
export const ProfileColors = {
  background: '#FFFFFF',
  textPrimary: '#0D0D0D',
  textSecondary: '#576375',
  gradientStart: 'rgba(255, 217, 204, 1)',
  gradientEnd: 'rgba(255, 255, 255, 1)',
  gradientTextStart: 'rgba(255, 151, 153, 1)',
  gradientTextEnd: 'rgba(255, 82, 86, 1)',
  primary: '#FF5256',
  iconBg: '#FFFFFF',
};

/**
 * Spacing
 */
export const ProfileSpacing = {
  headerPaddingTop: 69,
  headerPaddingHorizontal: 16,
  profileTop: 131,
  profileGap: 16,
  sectionGap: 24,
  sectionPaddingHorizontal: 16,
  sectionPaddingLeft: 6,
  itemGap: 16,
  logoutPaddingLeft: 16,
};

/**
 * Dimensions
 */
export const ProfileDimensions = {
  gradientHeight: 96,
  avatarSize: 120,
  iconSize: 24,
};

/**
 * Font Sizes
 */
export const ProfileFontSizes = {
  title: 20,
  name: 20,
  sectionTitle: 14,
  menuItem: 16,
  logout: 16,
};

/**
 * Text Content
 */
export const ProfileText = {
  title: 'Tài khoản',
  defaultName: 'Người dùng',
  
  // Sections
  personalSection: 'Cá nhân',
  appSection: 'Ứng dụng',
  policySection: 'Chính sách và hỗ trợ',
  
  // Menu items
  personalInfo: 'Thông tin cá nhân',
  notification: 'Thông báo',
  language: 'Ngôn ngữ',
  faq: 'Câu hỏi thường gặp',
  terms: 'Điều khoản sử dụng',
  privacy: 'Chính sách bảo mật',
  support: 'Trung tâm trợ giúp',
  about: 'Về chúng tôi',
  logout: 'Đăng xuất',
};

/**
 * Menu Items Data
 */
export interface MenuItem {
  id: string;
  title: string;
  icon: string;
  onPress?: () => void;
  submenu?: SubMenuItem[];
}

export interface SubMenuItem {
  id: string;
  title: string;
  icon: string;
  route: string;
}

export const PERSONAL_MENU: MenuItem[] = [
  {
    id: 'personal-info',
    title: ProfileText.personalInfo,
    icon: 'person-outline',
  },
  {
    id: 'posts-menu',
    title: 'Bài viết',
    icon: 'document-text-outline',
    submenu: [
      {
        id: 'my-posts',
        title: 'Bài viết của tôi',
        icon: 'create-outline',
        route: '/my-posts',
      },
      {
        id: 'saved-posts',
        title: 'Bài viết đã lưu',
        icon: 'bookmark-outline',
        route: '/saved-posts',
      },
      {
        id: 'liked-posts',
        title: 'Bài viết đã thích',
        icon: 'heart-outline',
        route: '/liked-posts',
      },
    ],
  },
];

export const APP_MENU: MenuItem[] = [
  {
    id: 'notification',
    title: ProfileText.notification,
    icon: 'notifications-outline',
  },
  {
    id: 'language',
    title: ProfileText.language,
    icon: 'globe-outline',
  },
];

export const POLICY_MENU: MenuItem[] = [
  {
    id: 'faq',
    title: ProfileText.faq,
    icon: 'help-circle-outline',
  },
  {
    id: 'terms',
    title: ProfileText.terms,
    icon: 'document-text-outline',
  },
  {
    id: 'privacy',
    title: ProfileText.privacy,
    icon: 'shield-checkmark-outline',
  },
  {
    id: 'support',
    title: ProfileText.support,
    icon: 'headset-outline',
  },
  {
    id: 'about',
    title: ProfileText.about,
    icon: 'people-outline',
  },
];

