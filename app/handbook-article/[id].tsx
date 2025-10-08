/**
 * Handbook Article Detail Route
 * Dynamic route for article detail page
 */

import { ArticleDetailScreen } from '@/components/handbook/ArticleDetailScreen';
import { Stack, useLocalSearchParams } from 'expo-router';

export default function HandbookArticlePage() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return null;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ArticleDetailScreen articleId={id} />
    </>
  );
}

