/**
 * Social Auth Service
 * Google và Apple Sign In
 */

import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import apiClient, { APIResponse, handleAPIError, saveTokens } from './api';
import { formatNetworkError, testCurrentAPIConfig } from './network-utils';

// Complete web browser session
WebBrowser.maybeCompleteAuthSession();

/**
 * Social Login Request
 */
export interface SocialLoginRequest {
  provider: 'google' | 'apple';
  socialId: string;
  name: string;
  email?: string;
  avatar?: string;
  platform?: 'ios' | 'android' | 'web';
  deviceId?: string;
  deviceName?: string;
  appVersion?: string;
  role?: 'pregnant' | 'family';
}

/**
 * Social Login Response
 */
export interface SocialLoginResponse {
  user: {
    id: string;
    phone: string;
    name: string;
    role: 'pregnant' | 'family';
    avatar?: string;
    isVerified: boolean;
    needsPhoneVerification: boolean;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

/**
 * Google User Info
 */
export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
}

/**
 * Apple User Info
 */
export interface AppleUserInfo {
  user: string;
  email?: string;
  fullName?: {
    givenName?: string;
    familyName?: string;
  };
}

/**
 * Social Auth Service Class
 */
class SocialAuthService {
  private googleConfig = {
    iosClientId: Constants.expoConfig?.extra?.googleAuth?.iosClientId || '534684063963-3u4bhq895uq0sh9lhght7m1qch476gps.apps.googleusercontent.com',
    androidClientId: Constants.expoConfig?.extra?.googleAuth?.androidClientId || '534684063963-20ld1pohcurvpu7d1f96m0drop22cc67.apps.googleusercontent.com',
    webClientId: Constants.expoConfig?.extra?.googleAuth?.webClientId || '534684063963-mevmcfv30t398m9aaef6th3d6am2omsj.apps.googleusercontent.com',
  };

  /**
   * Test backend connection health
   */
  private async testBackendConnection(): Promise<boolean> {
    try {
      const result = await testCurrentAPIConfig();
      console.log('[SocialAuth] Backend health check:', result.success ? 'OK' : 'FAILED');

      if (!result.success && result.suggestions) {
        console.log('[SocialAuth] Suggestions:', result.suggestions);
      }

      return result.success;
    } catch (error) {
      console.warn('[SocialAuth] Backend health check failed:', error);
      return false;
    }
  }

  /**
   * Get Google Config
   */
  getGoogleConfig() {
    return this.googleConfig;
  }

  /**
   * Sign in with Apple
   */
  async signInWithApple(): Promise<AppleUserInfo | null> {
    try {
      // Check if Apple Authentication is available
      const isAvailable = await AppleAuthentication.isAvailableAsync();

      if (!isAvailable) {
        console.warn('[AppleSignIn] Apple Sign In không khả dụng trên thiết bị này');
        throw new Error('Apple Sign In không khả dụng trên thiết bị này');
      }

      console.log('[AppleSignIn] Bắt đầu Apple Sign In...');

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      console.log('[AppleSignIn] Apple Sign In thành công');

      return {
        user: credential.user,
        email: credential.email || undefined,
        fullName: credential.fullName || undefined,
      };
    } catch (error: any) {
      console.error('[AppleSignIn] Error details:', {
        code: error.code,
        message: error.message,
        name: error.name,
        stack: error.stack,
      });

      // User cancelled
      if (error.code === 'ERR_CANCELED') {
        console.log('[AppleSignIn] User cancelled Apple Sign In');
        return null;
      }

      // Handle other errors
      const errorMessage = error.message || 'Đăng nhập Apple thất bại';
      console.error('[AppleSignIn] Apple Sign In Error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  /**
   * Login with social provider
   */
  async socialLogin(data: SocialLoginRequest, retryCount = 0): Promise<SocialLoginResponse> {
    const MAX_RETRIES = 3; // Increased retries
    const TIMEOUT_PROGRESSION = [15000, 30000, 45000, 60000]; // Progressive timeout: 15s, 30s, 45s, 60s

    try {
      console.log(`[SocialLogin] Attempt ${retryCount + 1}/${MAX_RETRIES + 1} - Calling API...`);

      // Test backend connection before making request (only on first attempt)
      // Disabled for now - will rely on API call timeout instead
      // if (retryCount === 0) {
      //   const isBackendHealthy = await this.testBackendConnection();
      //   if (!isBackendHealthy) {
      //     throw new Error('Backend server không phản hồi. Vui lòng kiểm tra:\n• Backend server đang chạy (port 5001)\n• Địa chỉ IP trong api.ts: 172.31.98.232\n• Cùng mạng WiFi với máy chạy backend');
      //   }
      // }

      const currentTimeout = TIMEOUT_PROGRESSION[retryCount] || 60000;
      console.log(`[SocialLogin] Using timeout: ${currentTimeout}ms`);

      const response = await apiClient.post<APIResponse<SocialLoginResponse>>(
        '/auth/social-login',
        data,
        {
          timeout: currentTimeout,
        }
      );

      const result = response.data.data!;

      // Save tokens if user doesn't need phone verification
      if (!result.user.needsPhoneVerification) {
        await saveTokens(result.tokens.accessToken, result.tokens.refreshToken);
      }

      console.log('[SocialLogin] Success!');
      return result;
    } catch (error: any) {
      console.error(`[SocialLogin] Error on attempt ${retryCount + 1}:`, error.code, error.message);

      // Handle timeout and network errors with retry
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout') ||
          error.code === 'ERR_NETWORK' || error.message?.includes('Network error') ||
          error.code === 'ECONNREFUSED') {

        if (retryCount < MAX_RETRIES) {
          const waitTime = Math.min(2000 * (retryCount + 1), 5000); // Progressive wait: 2s, 4s, 5s
          console.log(`[SocialLogin] ${error.code} - Retrying in ${waitTime}ms... (${retryCount + 1}/${MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          return this.socialLogin(data, retryCount + 1);
        }

        // Format network error with helpful suggestions
        const networkError = formatNetworkError(error, 'Social Login');
        throw new Error(networkError);
      }

      // Use default error handler for other errors
      const errorMessage = handleAPIError(error);
      throw new Error(errorMessage || 'Đăng nhập thất bại');
    }
  }

  /**
   * Complete social login with phone verification
   */
  async completeSocialLogin(
    socialId: string,
    provider: 'google' | 'apple',
    phone: string,
    sessionId: string,
    otp: string,
    retryCount = 0
  ): Promise<SocialLoginResponse> {
    const MAX_RETRIES = 3; // Increased retries
    const TIMEOUT_PROGRESSION = [15000, 30000, 45000, 60000]; // Progressive timeout

    try {
      console.log(`[CompleteSocialLogin] Attempt ${retryCount + 1}/${MAX_RETRIES + 1}`);

      const currentTimeout = TIMEOUT_PROGRESSION[retryCount] || 60000;
      console.log(`[CompleteSocialLogin] Using timeout: ${currentTimeout}ms`);

      const response = await apiClient.post<APIResponse<SocialLoginResponse>>(
        '/auth/complete-social-login',
        {
          socialId,
          provider,
          phone,
          sessionId,
          otp,
        },
        {
          timeout: currentTimeout,
        }
      );

      const result = response.data.data!;

      // Save tokens
      await saveTokens(result.tokens.accessToken, result.tokens.refreshToken);

      console.log('[CompleteSocialLogin] Success!');
      return result;
    } catch (error: any) {
      console.error(`[CompleteSocialLogin] Error on attempt ${retryCount + 1}:`, error.code, error.message);

      // Handle timeout and network errors with retry
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout') ||
          error.code === 'ERR_NETWORK' || error.message?.includes('Network error') ||
          error.code === 'ECONNREFUSED') {

        if (retryCount < MAX_RETRIES) {
          const waitTime = Math.min(2000 * (retryCount + 1), 5000); // Progressive wait
          console.log(`[CompleteSocialLogin] ${error.code} - Retrying in ${waitTime}ms... (${retryCount + 1}/${MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          return this.completeSocialLogin(socialId, provider, phone, sessionId, otp, retryCount + 1);
        }

        // Format network error with helpful suggestions
        const networkError = formatNetworkError(error, 'Complete Social Login');
        throw new Error(networkError);
      }

      // Use default error handler for other errors
      const errorMessage = handleAPIError(error);
      throw new Error(errorMessage || 'Hoàn thành đăng nhập thất bại');
    }
  }

  /**
   * Check if Apple Sign In is available
   */
  async isAppleSignInAvailable(): Promise<boolean> {
    if (Platform.OS !== 'ios') {
      return false;
    }
    return await AppleAuthentication.isAvailableAsync();
  }

  /**
   * Test connection to backend server
   */
  async testConnection(): Promise<{ success: boolean; message: string; details?: any }> {
    try {
      console.log('[SocialAuth] Testing connection to backend...');

      const result = await testCurrentAPIConfig();

      return {
        success: result.success,
        message: result.message,
        details: {
          baseURL: result.baseURL,
          suggestions: result.suggestions,
        },
      };
    } catch (error: any) {
      console.error('[SocialAuth] Connection test failed:', error);
      return {
        success: false,
        message: formatNetworkError(error, 'Connection test'),
        details: {
          baseURL: apiClient.defaults.baseURL,
        },
      };
    }
  }
}

export const socialAuthService = new SocialAuthService();
export default socialAuthService;

