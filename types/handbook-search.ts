/**
 * Handbook Search Types
 */

import { Animated } from 'react-native';

export interface HandbookArticle {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  category: string;
}

export interface HandbookSearchState {
  searchQuery: string;
  selectedCategories: string[];
  filteredArticles: HandbookArticle[];
  // Animation values
  categoryOpacity: Animated.Value;
  categoryTranslateY: Animated.Value;
  articlesOpacity: Animated.Value;
  articlesTranslateY: Animated.Value;
}

