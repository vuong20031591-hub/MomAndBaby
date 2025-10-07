import { HandbookSearchScreen } from '@/components/handbook';
import { Stack } from 'expo-router';

export default function HandbookSearch() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <HandbookSearchScreen />
    </>
  );
}

