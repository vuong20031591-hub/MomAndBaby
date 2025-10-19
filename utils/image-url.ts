/**
 * Image URL Utility
 * Helper để convert localhost URLs sang network URLs cho mobile
 */

import { API_BASE_URL } from '@/services';

/**
 * Convert localhost URLs to actual backend URL for mobile devices
 * @param url - Image URL from backend (có thể có localhost)
 * @returns URL với IP thực tế thay vì localhost
 */
export const getImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  
  // Replace localhost with actual backend URL
  if (url.includes('localhost')) {
    return url.replace('http://localhost:5001', API_BASE_URL);
  }
  
  return url;
};

/**
 * Convert image URL to React Native Image source format
 * @param url - Image URL from backend
 * @returns Object với format { uri: string } hoặc null
 */
export const getImageSource = (url: string | null | undefined) => {
  const imageUrl = getImageUrl(url);
  return imageUrl ? { uri: imageUrl } : null;
};
