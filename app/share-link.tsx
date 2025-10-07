import { ShareLinkScreen } from '@/components/share-link';
import { Stack } from 'expo-router';

export default function ShareLink() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ShareLinkScreen />
    </>
  );
}

