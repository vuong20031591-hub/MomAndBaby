/**
 * LoginScreen Wrapper
 * Wrapper component để sử dụng hooks với LoginScreen
 */

import { useGoogleSignIn } from '@/hooks/use-google-signin';
import socialAuthService from '@/services/social-auth.service';
import { getUserRole } from '@/utils/role-storage';
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import { LoginScreen } from './LoginScreen';

export const LoginScreenWrapper: React.FC = () => {
  const { signIn: googleSignIn, userInfo: googleUserInfo, loading: googleLoading, error: googleError } = useGoogleSignIn();

  // Handle Google Sign In success
  useEffect(() => {
    if (googleUserInfo) {
      console.log('[LoginWrapper] Google user info received, processing...');
      handleGoogleSuccess(googleUserInfo);
    }
  }, [googleUserInfo]);

  // Handle Google Sign In error
  useEffect(() => {
    if (googleError) {
      console.error('[LoginWrapper] Google Sign In error:', googleError);
      Alert.alert('Lỗi đăng nhập Google', googleError);
    }
  }, [googleError]);

  const handleGoogleSuccess = async (userInfo: any) => {
    try {
      console.log('[LoginWrapper] Calling social login API...');

      // Call social login API
      const result = await socialAuthService.socialLogin({
        provider: 'google',
        socialId: userInfo.id,
        name: userInfo.name,
        email: userInfo.email,
        avatar: userInfo.picture,
        platform: Platform.OS as 'ios' | 'android' | 'web',
      });

      console.log('[LoginWrapper] Social login API response:', {
        needsPhoneVerification: result.user.needsPhoneVerification,
        userId: result.user.id,
      });

      // Check if user needs phone verification
      if (result.user.needsPhoneVerification) {
        console.log('[LoginWrapper] User needs phone verification, navigating to social-phone...');

        // Navigate to social-phone screen
        const role = await getUserRole();
        router.push({
          pathname: '/social-phone',
          params: {
            role: role || 'pregnant',
            provider: 'google',
            socialId: userInfo.id,
            name: userInfo.name,
            email: userInfo.email || '',
            avatar: userInfo.picture || '',
          },
        });
      } else {
        console.log('[LoginWrapper] User already verified, navigating to home...');
        // User already has phone verified, go to home
        router.replace('/(tabs)' as any);
      }
    } catch (error: any) {
      console.error('[LoginWrapper] Social login error:', error);
      Alert.alert('Lỗi', error.message || 'Đăng nhập Google thất bại');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      console.log('[LoginWrapper] Google login button pressed');
      await googleSignIn();
    } catch (error: any) {
      console.error('[LoginWrapper] Google login error:', error);
      Alert.alert('Lỗi', error.message || 'Đăng nhập Google thất bại');
    }
  };

  const handleAppleLogin = async () => {
    try {
      // Check if Apple Sign In is available
      const isAvailable = await socialAuthService.isAppleSignInAvailable();
      
      if (!isAvailable) {
        Alert.alert('Thông báo', 'Apple Sign In không khả dụng trên thiết bị này');
        return;
      }

      // Sign in with Apple
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Get user name
      const fullName = credential.fullName;
      const name = fullName?.givenName && fullName?.familyName
        ? `${fullName.givenName} ${fullName.familyName}`
        : fullName?.givenName || fullName?.familyName || 'Apple User';

      // Call social login API
      const result = await socialAuthService.socialLogin({
        provider: 'apple',
        socialId: credential.user,
        name,
        email: credential.email,
        platform: Platform.OS as 'ios' | 'android' | 'web',
      });

      // Check if user needs phone verification
      if (result.user.needsPhoneVerification) {
        // Navigate to social-phone screen
        const role = await getUserRole();
        router.push({
          pathname: '/social-phone',
          params: {
            role: role || 'pregnant',
            provider: 'apple',
            socialId: credential.user,
            name,
            email: credential.email || '',
          },
        });
      } else {
        // User already has phone verified, go to home
        router.replace('/(tabs)' as any);
      }
    } catch (error: any) {
      if (error.code === 'ERR_CANCELED') {
        // User cancelled, do nothing
        return;
      }
      Alert.alert('Lỗi', error.message || 'Đăng nhập Apple thất bại');
    }
  };

  return (
    <LoginScreen
      onGoogleLogin={handleGoogleLogin}
      onAppleLogin={handleAppleLogin}
      googleLoading={googleLoading}
    />
  );
};

