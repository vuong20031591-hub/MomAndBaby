/**
 * Handbook Types
 * Type definitions cho trang Cẩm nang
 */

export interface Category {
  id: string;
  title: string;
  image: any;
  description?: string;
}

export interface HandbookScreenProps {
  onNotificationPress?: () => void;
}

