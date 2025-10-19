/**
 * LoginScreen Wrapper
 * Wrapper component để sử dụng hooks với LoginScreen
 */

import { useGoogleSignIn } from '@/hooks/use-google-signin';
import socialAuthService from '@/services/social-auth.service';
import { getUserRole, saveUserRole } from '@/utils/role-storage';
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { LoginScreen } from './LoginScreen';

export const LoginScreenWrapper: React.FC = () => {
  const { signIn: googleSignIn, userInfo: googleUserInfo, loading: googleLoading, error: googleError } = useGoogleSignIn();
  const [isAppleSignInAvailable, setIsAppleSignInAvailable] = useState(false);

  // Check Apple Sign In availability on mount
  useEffect(() => {
    const checkAppleAvailability = async () => {
      try {
        console.log('[LoginWrapper] Checking Apple Sign In availability...');
        const isAvailable = await socialAuthService.isAppleSignInAvailable();
        console.log('[LoginWrapper] Apple Sign In available:', isAvailable);
        setIsAppleSignInAvailable(isAvailable);


      } catch (error) {
        console.log('[LoginWrapper] Apple Sign In not available:', error);
        setIsAppleSignInAvailable(false);


      }
    };

    checkAppleAvailability();
  }, []);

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
        console.log('[LoginWrapper] User already verified');
        // User already has phone verified
        // Check if user needs to set pregnancy info
        const user = result.user;

        // Save role to AsyncStorage
        await saveUserRole(user.role as 'pregnant' | 'family');
        console.log('[LoginWrapper] Saved role to AsyncStorage:', user.role);

        if (user.role === 'pregnant' && !user.pregnancyInfo?.dueDate) {
          // Pregnant user without pregnancy info → Navigate to pregnancy-info
          console.log('[LoginWrapper] Pregnant user without pregnancy info, navigating to pregnancy-info');
          router.push('/pregnancy-info');
        } else {
          // User has pregnancy info or is family → Navigate to home
          console.log('[LoginWrapper] User ready, navigating to home');
          router.replace('/(tabs)' as any);
        }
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
      console.log('[LoginWrapper] Apple login button pressed');

      // Debug alert
      Alert.alert(
        'Debug Apple Login',
        `Button pressed!\nAvailable: ${isAppleSignInAvailable}\nPlatform: ${Platform.OS}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => continueAppleLogin() }
        ]
      );
    } catch (error: any) {
      console.error('[LoginWrapper] Apple Sign In error:', error);
      Alert.alert('Lỗi', error.message || 'Đăng nhập Apple thất bại');
    }
  };

  const continueAppleLogin = async () => {
    try {
      // Double check availability
      if (!isAppleSignInAvailable) {
        Alert.alert('Thông báo', 'Apple Sign In không khả dụng trên thiết bị này');
        return;
      }

      console.log('[LoginWrapper] Starting Apple Sign In...');

      // Sign in with Apple
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      console.log('[LoginWrapper] Apple Sign In successful, processing credential...');

      // Debug alert for successful sign in
      Alert.alert(
        'Apple Sign In Success!',
        `User: ${credential.user}\nEmail: ${credential.email || 'None'}`,
        [{ text: 'OK' }]
      );

      // Build user name - ensure it's never empty
      let name = 'Apple User';
      if (credential.fullName) {
        const givenName = credential.fullName.givenName?.trim() || '';
        const familyName = credential.fullName.familyName?.trim() || '';
        const fullName = `${givenName} ${familyName}`.trim();
        if (fullName) {
          name = fullName;
        }
      }

      console.log('[LoginWrapper] Calling social login API for Apple...');

      // Call social login API
      const result = await socialAuthService.socialLogin({
        provider: 'apple',
        socialId: credential.user,
        name,
        email: credential.email || undefined,
        platform: Platform.OS as 'ios' | 'android' | 'web',
      });

      console.log('[LoginWrapper] Apple social login API response:', {
        needsPhoneVerification: result.user.needsPhoneVerification,
        userId: result.user.id,
      });

      // Check if user needs phone verification
      if (result.user.needsPhoneVerification) {
        console.log('[LoginWrapper] Apple user needs phone verification, navigating to social-phone...');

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
        console.log('[LoginWrapper] Apple user already verified');
        // User already has phone verified
        // Check if user needs to set pregnancy info
        const user = result.user;

        // Save role to AsyncStorage
        await saveUserRole(user.role as 'pregnant' | 'family');
        console.log('[LoginWrapper] Saved role to AsyncStorage:', user.role);

        if (user.role === 'pregnant' && !user.pregnancyInfo?.dueDate) {
          // Pregnant user without pregnancy info → Navigate to pregnancy-info
          console.log('[LoginWrapper] Pregnant user without pregnancy info, navigating to pregnancy-info');
          router.push('/pregnancy-info');
        } else {
          // User has pregnancy info or is family → Navigate to home
          console.log('[LoginWrapper] User ready, navigating to home');
          router.replace('/(tabs)' as any);
        }
      }
    } catch (error: any) {
      if (error.code === 'ERR_REQUEST_CANCELED' || error.code === 'ERR_CANCELED') {
        console.log('[LoginWrapper] Apple Sign In cancelled by user');
        return;
      }
      console.error('[LoginWrapper] Apple Sign In error:', error);

      // Format error message with helpful suggestions
      let errorTitle = 'Lỗi đăng nhập Apple';
      let errorMessage = error.message || 'Đã xảy ra lỗi không xác định';

      // Provide specific error handling
      if (error.message?.includes('Backend server không phản hồi')) {
        errorTitle = 'Lỗi kết nối server';
        errorMessage = error.message;
      } else if (error.message?.includes('timeout') || error.code === 'ECONNABORTED') {
        errorTitle = 'Kết nối hết thời gian';
        errorMessage = 'Backend server không phản hồi. Vui lòng:\n• Kiểm tra backend server đang chạy\n• Kiểm tra cùng mạng WiFi\n• Thử lại sau ít phút';
      } else if (error.message?.includes('Network error') || error.code === 'ERR_NETWORK') {
        errorTitle = 'Lỗi kết nối mạng';
        errorMessage = 'Không thể kết nối đến server. Vui lòng:\n• Kiểm tra kết nối WiFi\n• Kiểm tra backend server đang chạy\n• Kiểm tra IP address trong cấu hình';
      }

      Alert.alert(errorTitle, errorMessage);
    }
  };

  return (
    <LoginScreen
      onGoogleLogin={handleGoogleLogin}
      onAppleLogin={handleAppleLogin}
      googleLoading={googleLoading}
      isAppleSignInAvailable={isAppleSignInAvailable}
    />
  );
};

