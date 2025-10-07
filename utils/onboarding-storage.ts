/**
 * Onboarding Storage Utilities
 * Quản lý trạng thái onboarding với AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/onboarding';
import type { OnboardingState } from '@/types/onboarding';

/**
 * Kiểm tra xem user đã hoàn thành onboarding chưa
 */
export const hasCompletedOnboarding = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING);
    return value === 'true';
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
};

/**
 * Đánh dấu onboarding đã hoàn thành
 */
export const setOnboardingCompleted = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING, 'true');
  } catch (error) {
    console.error('Error setting onboarding completed:', error);
  }
};

/**
 * Lấy slide cuối cùng đã xem
 */
export const getLastViewedSlide = async (): Promise<number> => {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.LAST_VIEWED_SLIDE);
    return value ? parseInt(value, 10) : 0;
  } catch (error) {
    console.error('Error getting last viewed slide:', error);
    return 0;
  }
};

/**
 * Lưu slide cuối cùng đã xem
 */
export const setLastViewedSlide = async (slideIndex: number): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_VIEWED_SLIDE, slideIndex.toString());
  } catch (error) {
    console.error('Error setting last viewed slide:', error);
  }
};

/**
 * Reset onboarding state (dùng cho testing)
 */
export const resetOnboardingState = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.HAS_COMPLETED_ONBOARDING,
      STORAGE_KEYS.LAST_VIEWED_SLIDE,
    ]);
  } catch (error) {
    console.error('Error resetting onboarding state:', error);
  }
};

/**
 * Lấy toàn bộ onboarding state
 */
export const getOnboardingState = async (): Promise<OnboardingState> => {
  try {
    const [hasCompleted, lastSlide] = await Promise.all([
      hasCompletedOnboarding(),
      getLastViewedSlide(),
    ]);

    return {
      hasCompletedOnboarding: hasCompleted,
      lastViewedSlide: lastSlide,
    };
  } catch (error) {
    console.error('Error getting onboarding state:', error);
    return {
      hasCompletedOnboarding: false,
      lastViewedSlide: 0,
    };
  }
};

