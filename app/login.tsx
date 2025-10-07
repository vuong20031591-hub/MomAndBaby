import { LoginScreenWrapper } from '@/components/login';
import { Stack } from 'expo-router';

export default function Login() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LoginScreenWrapper />
    </>
  );
}

