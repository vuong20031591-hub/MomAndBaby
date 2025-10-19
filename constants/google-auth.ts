/**
 * Google Authentication Configuration
 * Cấu hình OAuth 2.0 Client IDs từ Google Cloud Console
 */

import Constants from 'expo-constants';

/**
 * Google OAuth Client IDs
 * Lấy từ app.json extra.googleAuth
 */
export const GOOGLE_AUTH_CONFIG = {
  // iOS Client ID
  iosClientId: Constants.expoConfig?.extra?.googleAuth?.iosClientId || 
    '534684063963-3u4bhq895uq0sh9lhght7m1qch476gps.apps.googleusercontent.com',
  
  // Android Client ID
  androidClientId: Constants.expoConfig?.extra?.googleAuth?.androidClientId || 
    '534684063963-20ld1pohcurvpu7d1f96m0drop22cc67.apps.googleusercontent.com',
  
  // Web Client ID (BẮT BUỘC cho cả iOS và Android)
  webClientId: Constants.expoConfig?.extra?.googleAuth?.webClientId || 
    '534684063963-mevmcfv30t398m9aaef6th3d6am2omsj.apps.googleusercontent.com',
};

/**
 * Mock Google User Data
 * Sử dụng cho testing và development
 */
export const MOCK_GOOGLE_USER = {
  id: 'google_mock_user_123456789',
  email: 'testuser@gmail.com',
  verified_email: true,
  name: 'Test User Google',
  given_name: 'Test',
  family_name: 'User',
  picture: 'https://lh3.googleusercontent.com/a/default-user',
  locale: 'vi',
};

/**
 * Google Sign In Scopes
 */
export const GOOGLE_SCOPES = [
  'profile',
  'email',
];

/**
 * Log Google Config (for debugging)
 */
export const logGoogleConfig = () => {
  console.log('[Google Auth Config]', {
    iosClientId: GOOGLE_AUTH_CONFIG.iosClientId.substring(0, 20) + '...',
    androidClientId: GOOGLE_AUTH_CONFIG.androidClientId.substring(0, 20) + '...',
    webClientId: GOOGLE_AUTH_CONFIG.webClientId.substring(0, 20) + '...',
  });
};

