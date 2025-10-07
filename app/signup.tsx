/**
 * Signup Screen Route
 * Màn hình đăng ký tài khoản
 */

import { SignupScreen } from '@/components/signup';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

export default function SignupRoute() {
  const params = useLocalSearchParams<{ role?: string }>();
  return <SignupScreen role={params.role} />;
}

