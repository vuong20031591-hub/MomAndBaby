/**
 * Social Auth Service
 * Google và Apple Sign In
 */

import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import apiClient, { APIResponse, handleAPIError, saveTokens } from './api';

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
    // TODO: Thay thế bằng Google Client ID thực tế
    iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
    androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
  };

  /**
   * Sign in with Google
   */
  async signInWithGoogle(): Promise<GoogleUserInfo | null> {
    try {
      const [request, response, promptAsync] = Google.useAuthRequest({
        iosClientId: this.googleConfig.iosClientId,
        androidClientId: this.googleConfig.androidClientId,
        webClientId: this.googleConfig.webClientId,
      });

      if (!request) {
        throw new Error('Failed to create Google auth request');
      }

      const result = await promptAsync();

      if (result.type === 'success') {
        const { authentication } = result;
        
        // Get user info from Google
        const userInfoResponse = await fetch(
          'https://www.googleapis.com/userinfo/v2/me',
          {
            headers: { Authorization: `Bearer ${authentication?.accessToken}` },
          }
        );

        const userInfo: GoogleUserInfo = await userInfoResponse.json();
        return userInfo;
      }

      return null;
    } catch (error) {
      console.error('Google Sign In Error:', error);
      throw new Error('Đăng nhập Google thất bại');
    }
  }

  /**
   * Sign in with Apple
   */
  async signInWithApple(): Promise<AppleUserInfo | null> {
    try {
      // Check if Apple Authentication is available
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      
      if (!isAvailable) {
        throw new Error('Apple Sign In không khả dụng trên thiết bị này');
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      return {
        user: credential.user,
        email: credential.email || undefined,
        fullName: credential.fullName || undefined,
      };
    } catch (error: any) {
      if (error.code === 'ERR_CANCELED') {
        // User cancelled
        return null;
      }
      console.error('Apple Sign In Error:', error);
      throw new Error('Đăng nhập Apple thất bại');
    }
  }

  /**
   * Login with social provider
   */
  async socialLogin(data: SocialLoginRequest): Promise<SocialLoginResponse> {
    try {
      const response = await apiClient.post<APIResponse<SocialLoginResponse>>(
        '/auth/social-login',
        data
      );

      const result = response.data.data!;

      // Save tokens if user doesn't need phone verification
      if (!result.user.needsPhoneVerification) {
        await saveTokens(result.tokens.accessToken, result.tokens.refreshToken);
      }

      return result;
    } catch (error) {
      throw new Error(handleAPIError(error));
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
    otp: string
  ): Promise<SocialLoginResponse> {
    try {
      const response = await apiClient.post<APIResponse<SocialLoginResponse>>(
        '/auth/complete-social-login',
        {
          socialId,
          provider,
          phone,
          sessionId,
          otp,
        }
      );

      const result = response.data.data!;

      // Save tokens
      await saveTokens(result.tokens.accessToken, result.tokens.refreshToken);

      return result;
    } catch (error) {
      throw new Error(handleAPIError(error));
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
}

export const socialAuthService = new SocialAuthService();
export default socialAuthService;

