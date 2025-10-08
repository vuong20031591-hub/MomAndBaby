/**
 * Change Password Page
 */

import { ChangePasswordScreen } from '@/components/profile/ChangePasswordScreen';
import { Stack } from 'expo-router';

export default function ChangePasswordPage() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ChangePasswordScreen />
    </>
  );
}

