/**
 * Handbook Types
 * Type definitions cho trang Cẩm nang
 */

export interface Category {
  id: string;
  title: string;
  image: any;
  description?: string;
  articlesCount?: number;
}

export interface HandbookScreenProps {
  onNotificationPress?: () => void;
}

