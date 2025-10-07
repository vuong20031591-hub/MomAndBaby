import { LoginScreen } from '@/components/login';
import { Stack } from 'expo-router';

export default function Login() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LoginScreen />
    </>
  );
}

