/**
 * useGoogleSignIn Hook
 * Hook để xử lý Google Sign In
 */

import type { GoogleUserInfo } from '@/services/social-auth.service';
import * as Google from 'expo-auth-session/providers/google';
import { useEffect, useState } from 'react';

// Google Client IDs
// TODO: Thay thế bằng Client IDs thực tế từ Google Cloud Console
// Hướng dẫn lấy Client IDs: docs/SETUP-SOCIAL-LOGIN.md
const GOOGLE_CONFIG = {
  // iOS Client ID - Lấy từ Google Cloud Console > Credentials > iOS
  iosClientId: '1234567890-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',

  // Android Client ID - Lấy từ Google Cloud Console > Credentials > Android
  androidClientId: '1234567890-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',

  // Web Client ID - Lấy từ Google Cloud Console > Credentials > Web
  // BẮT BUỘC: Web Client ID cần thiết cho cả iOS và Android
  webClientId: '1234567890-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',
};

export const useGoogleSignIn = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: GOOGLE_CONFIG.iosClientId,
    androidClientId: GOOGLE_CONFIG.androidClientId,
    webClientId: GOOGLE_CONFIG.webClientId,
  });

  const [userInfo, setUserInfo] = useState<GoogleUserInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle authentication response
  useEffect(() => {
    if (response?.type === 'success') {
      console.log('[Google Sign In] Authentication successful');
      const { authentication } = response;
      getUserInfo(authentication?.accessToken);
    } else if (response?.type === 'error') {
      console.error('[Google Sign In] Authentication error:', response.error);
      setError(response.error?.message || 'Đăng nhập Google thất bại');
      setLoading(false);
    } else if (response?.type === 'cancel') {
      console.log('[Google Sign In] User cancelled');
      setLoading(false);
    }
  }, [response]);

  const getUserInfo = async (token: string | undefined) => {
    if (!token) {
      console.error('[Google Sign In] No access token');
      setError('Không có access token');
      setLoading(false);
      return;
    }

    try {
      console.log('[Google Sign In] Fetching user info...');
      setError(null);

      const userInfoResponse = await fetch(
        'https://www.googleapis.com/userinfo/v2/me',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!userInfoResponse.ok) {
        throw new Error(`HTTP ${userInfoResponse.status}: ${userInfoResponse.statusText}`);
      }

      const info: GoogleUserInfo = await userInfoResponse.json();
      console.log('[Google Sign In] User info received:', {
        id: info.id,
        name: info.name,
        email: info.email,
      });

      setUserInfo(info);
      setLoading(false);
    } catch (err: any) {
      console.error('[Google Sign In] Get user info error:', err);
      setError('Không thể lấy thông tin người dùng từ Google');
      setLoading(false);
    }
  };

  const signIn = async () => {
    try {
      console.log('[Google Sign In] Starting sign in...');
      setLoading(true);
      setError(null);
      setUserInfo(null); // Reset user info

      // Check if request is ready
      if (!request) {
        console.error('[Google Sign In] Request not ready');
        setError('Google Sign In chưa sẵn sàng. Vui lòng thử lại.');
        setLoading(false);
        return;
      }

      console.log('[Google Sign In] Prompting user...');
      const result = await promptAsync();

      // Note: Loading state will be managed by useEffect based on response
      console.log('[Google Sign In] Prompt result:', result.type);
    } catch (err: any) {
      console.error('[Google Sign In] Sign in error:', err);
      setError(err.message || 'Đăng nhập Google thất bại');
      setLoading(false);
    }
  };

  return {
    signIn,
    userInfo,
    loading,
    error,
    request,
  };
};

