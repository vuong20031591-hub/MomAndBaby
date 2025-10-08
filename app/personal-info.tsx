/**
 * Personal Info Page
 */

import { PersonalInfoScreen } from '@/components/profile/PersonalInfoScreen';
import { Stack } from 'expo-router';

export default function PersonalInfoPage() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <PersonalInfoScreen />
    </>
  );
}

