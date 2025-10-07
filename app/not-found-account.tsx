import { NotFoundAccountScreen } from '@/components/not-found-account';
import { Stack } from 'expo-router';

export default function NotFoundAccount() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <NotFoundAccountScreen />
    </>
  );
}

