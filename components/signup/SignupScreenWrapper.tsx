/**
 * SignupScreen Wrapper
 * Wrapper component để sử dụng hooks với SignupScreen
 */

import { useGoogleSignIn } from '@/hooks/use-google-signin';
import socialAuthService from '@/services/social-auth.service';
import { getUserRole, saveUserRole } from '@/utils/role-storage';
import * as AppleAuthentication from 'expo-apple-authentication';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { SignupScreen } from './SignupScreen';

export const SignupScreenWrapper: React.FC = () => {
  // Get role from route params or AsyncStorage
  const params = useLocalSearchParams();
  const [role, setRole] = useState<string>('pregnant');

  // Load role from AsyncStorage on mount
  useEffect(() => {
    const loadRole = async () => {
      // First check if role is in params
      if (params.role) {
        setRole(params.role as string);
        return;
      }

      // Otherwise get from AsyncStorage
      const storedRole = await getUserRole();
      if (storedRole) {
        console.log('[SignupWrapper] Loaded role from AsyncStorage:', storedRole);
        setRole(storedRole);
      } else {
        console.log('[SignupWrapper] No role found, using default: pregnant');
        setRole('pregnant');
      }
    };

    loadRole();
  }, [params.role]);

  const { signIn: googleSignIn, userInfo: googleUserInfo, loading: googleLoading, error: googleError } = useGoogleSignIn();
  const [isAppleSignInAvailable, setIsAppleSignInAvailable] = useState(false);

  // Check Apple Sign In availability
  useEffect(() => {
    const checkAppleSignIn = async () => {
      if (Platform.OS === 'ios') {
        const available = await AppleAuthentication.isAvailableAsync();
        setIsAppleSignInAvailable(available);
      }
    };
    checkAppleSignIn();
  }, []);

  // Handle Google Sign In success
  useEffect(() => {
    if (googleUserInfo) {
      handleGoogleSuccess(googleUserInfo);
    }
  }, [googleUserInfo]);

  // Handle Google Sign In error
  useEffect(() => {
    if (googleError) {
      console.error('[SignupWrapper] Google Sign In error:', googleError);
      Alert.alert('Lỗi đăng ký Google', googleError);
    }
  }, [googleError]);

  const handleGoogleSuccess = async (userInfo: any) => {
    try {
      console.log('[SignupWrapper] Calling social login API with role:', role);

      // Call social login API with role
      const result = await socialAuthService.socialLogin({
        provider: 'google',
        socialId: userInfo.id,
        name: userInfo.name,
        email: userInfo.email,
        avatar: userInfo.picture,
        platform: Platform.OS as 'ios' | 'android' | 'web',
        role: role as 'pregnant' | 'family', // Pass role from route params
      });

      console.log('[SignupWrapper] Social login API response:', {
        needsPhoneVerification: result.user.needsPhoneVerification,
        userId: result.user.id,
        role: result.user.role,
      });

      if (result.user.needsPhoneVerification) {
        // Navigate to phone verification screen
        console.log('[SignupWrapper] Navigating to social-phone screen');
        router.push({
          pathname: '/social-phone',
          params: {
            provider: 'google',
            socialId: userInfo.id,
            name: userInfo.name,
            email: userInfo.email || '',
            avatar: userInfo.picture || '',
            role: role || 'pregnant',
          },
        });
      } else {
        // User already exists, save role and navigate to home
        await saveUserRole(result.user.role as 'pregnant' | 'family');
        console.log('[SignupWrapper] Saved role to AsyncStorage:', result.user.role);
        console.log('[SignupWrapper] User exists, navigating to home');
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      console.error('[SignupWrapper] Social login error:', error);
      Alert.alert('Lỗi đăng ký', error.message || 'Đăng ký Google thất bại');
    }
  };

  const handleGoogleSignup = async () => {
    try {
      console.log('[SignupWrapper] Google signup button pressed');
      await googleSignIn();
    } catch (error: any) {
      console.error('[SignupWrapper] Google signup error:', error);
      Alert.alert('Lỗi', error.message || 'Đăng ký Google thất bại');
    }
  };

  const handleAppleSignup = async () => {
    try {
      console.log('[SignupWrapper] Apple signup button pressed - testing directly');

      // Check availability
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      console.log('[SignupWrapper] Apple Sign In available:', isAvailable);

      if (!isAvailable) {
        Alert.alert('Không khả dụng', 'Apple Sign In không khả dụng trên thiết bị này');
        return;
      }

      // Attempt sign in
      console.log('[SignupWrapper] Calling AppleAuthentication.signInAsync...');
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      console.log('[SignupWrapper] Apple Sign In successful:', {
        user: credential.user,
        email: credential.email,
        fullName: credential.fullName,
      });

      // Build user name - ensure it's never empty
      let userName = 'Apple User';
      if (credential.fullName) {
        const givenName = credential.fullName.givenName?.trim() || '';
        const familyName = credential.fullName.familyName?.trim() || '';
        const fullName = `${givenName} ${familyName}`.trim();
        if (fullName) {
          userName = fullName;
        }
      }

      // Call social login API
      const result = await socialAuthService.socialLogin({
        provider: 'apple',
        socialId: credential.user,
        name: userName,
        email: credential.email || undefined,
        platform: Platform.OS as 'ios' | 'android' | 'web',
      });

      console.log('[SignupWrapper] Social login API response:', {
        needsPhoneVerification: result.user.needsPhoneVerification,
        userId: result.user.id,
      });

      // Get user role from storage
      const role = await getUserRole();

      if (result.user.needsPhoneVerification) {
        // Navigate to phone verification screen
        console.log('[SignupWrapper] Navigating to social-phone screen');
        router.push({
          pathname: '/social-phone',
          params: {
            provider: 'apple',
            socialId: credential.user,
            name: credential.fullName
              ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim()
              : 'Apple User',
            email: credential.email || '',
            role: role || 'pregnant',
          },
        });
      } else {
        // User already exists, save role and navigate to home
        await saveUserRole(result.user.role as 'pregnant' | 'family');
        console.log('[SignupWrapper] Saved role to AsyncStorage:', result.user.role);
        console.log('[SignupWrapper] User exists, navigating to home');
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      if (error.code === 'ERR_REQUEST_CANCELED' || error.code === 'ERR_CANCELED') {
        console.log('[SignupWrapper] Apple Sign In cancelled by user');
        return;
      }
      console.error('[SignupWrapper] Apple Sign In error:', error);

      // Format error message with helpful suggestions
      let errorTitle = 'Lỗi đăng ký Apple';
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
    <SignupScreen
      role={role}
      onGoogleSignup={handleGoogleSignup}
      onAppleSignup={handleAppleSignup}
      googleLoading={googleLoading}
      isAppleSignInAvailable={isAppleSignInAvailable}
      prefilledEmail={googleUserInfo?.email}
      prefilledName={googleUserInfo?.name}
      isEmailFromSocial={!!googleUserInfo}
    />
  );
};

