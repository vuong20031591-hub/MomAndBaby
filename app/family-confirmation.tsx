import { FamilyConfirmationScreen } from '@/components/family-confirmation';
import { Stack } from 'expo-router';

export default function FamilyConfirmation() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <FamilyConfirmationScreen />
    </>
  );
}



