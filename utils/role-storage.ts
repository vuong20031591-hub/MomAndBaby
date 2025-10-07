/**
 * Role Storage Utilities
 * Quản lý lưu trữ role của user với AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const ROLE_STORAGE_KEY = '@aubook:userRole';

export type UserRole = 'pregnant' | 'family';

/**
 * Lưu role của user vào AsyncStorage
 */
export const saveUserRole = async (role: UserRole): Promise<void> => {
  try {
    await AsyncStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch (error) {
    console.error('Error saving user role:', error);
  }
};

/**
 * Lấy role của user từ AsyncStorage
 */
export const getUserRole = async (): Promise<UserRole | null> => {
  try {
    const role = await AsyncStorage.getItem(ROLE_STORAGE_KEY);
    return role as UserRole | null;
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }
};

/**
 * Xóa role của user khỏi AsyncStorage
 */
export const clearUserRole = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(ROLE_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing user role:', error);
  }
};

