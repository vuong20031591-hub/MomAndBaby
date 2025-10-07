import { FindMotherAccountScreen } from '@/components/find-mother-account';
import { Stack } from 'expo-router';

export default function FindMotherAccount() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <FindMotherAccountScreen />
    </>
  );
}

