/**
 * Reset App Utility
 * Xóa tất cả dữ liệu và reset app về trạng thái ban đầu
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

/**
 * Reset app về trạng thái ban đầu
 * Xóa tất cả dữ liệu trong AsyncStorage và chuyển về trang Select Account
 */
export const resetApp = async (): Promise<void> => {
  try {
    console.log('[Reset App] Starting app reset...');

    // Xóa tất cả dữ liệu trong AsyncStorage
    await AsyncStorage.clear();
    console.log('[Reset App] AsyncStorage cleared');

    // Chuyển về trang Select Account
    router.replace('/select-account');
    console.log('[Reset App] Navigated to select-account');

    console.log('[Reset App] App reset completed!');
  } catch (error) {
    console.error('[Reset App] Error resetting app:', error);
    throw error;
  }
};

/**
 * Xóa chỉ auth tokens (đăng xuất)
 */
export const clearAuthTokens = async (): Promise<void> => {
  try {
    console.log('[Reset App] Clearing auth tokens...');
    
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
    
    console.log('[Reset App] Auth tokens cleared');
  } catch (error) {
    console.error('[Reset App] Error clearing auth tokens:', error);
    throw error;
  }
};

/**
 * Xóa user role
 */
export const clearUserRole = async (): Promise<void> => {
  try {
    console.log('[Reset App] Clearing user role...');
    
    await AsyncStorage.removeItem('userRole');
    
    console.log('[Reset App] User role cleared');
  } catch (error) {
    console.error('[Reset App] Error clearing user role:', error);
    throw error;
  }
};



