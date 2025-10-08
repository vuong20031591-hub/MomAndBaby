/**
 * Edit Personal Info Page
 */

import { EditPersonalInfoScreen } from '@/components/profile/EditPersonalInfoScreen';
import { Stack } from 'expo-router';

export default function EditPersonalInfoPage() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <EditPersonalInfoScreen />
    </>
  );
}

