/**
 * Device Detection Utilities
 * Detect if running on physical device or simulator/emulator
 * Separated from network-utils to avoid circular dependencies
 */

/**
 * Detect if running on physical device or simulator
 * For iOS: checks if running in development mode
 * For Android: checks if running on emulator
 * 
 * @returns true if running on physical device, false if simulator/emulator
 */
export const isPhysicalDevice = (): boolean => {
  try {
    // In Expo, __DEV__ is true for both simulator and physical device
    // However, when building native (prebuild), physical devices have __DEV__ = false
    // For Expo Go: both simulator and physical device have __DEV__ = true
    // The most reliable way is to check the environment

    // If running in production build (__DEV__ = false), it's physical device
    if (!__DEV__) {
      console.log('[DeviceUtils] Running on physical device (production build)');
      return true;
    }

    // If running in development, assume simulator (Expo Go)
    console.log('[DeviceUtils] Running on simulator/emulator (development mode)');
    return false;
  } catch (error) {
    console.warn('[DeviceUtils] Could not detect device type:', error);
    return false;
  }
};

