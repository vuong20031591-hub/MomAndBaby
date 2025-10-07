/**
 * Handbook Category Detail Route
 * Dynamic route for category detail page
 */

import { CategoryDetailScreen } from '@/components/handbook/CategoryDetailScreen';
import { Stack, useLocalSearchParams } from 'expo-router';

export default function HandbookCategoryPage() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return null;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <CategoryDetailScreen categoryId={id} />
    </>
  );
}

