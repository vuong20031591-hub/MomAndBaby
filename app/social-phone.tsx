import SocialPhoneScreenWrapper from '@/components/social-phone/SocialPhoneScreen';
import { Stack } from 'expo-router';

export default function SocialPhone() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SocialPhoneScreenWrapper />
    </>
  );
}

