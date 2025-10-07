/**
 * Category Detail Types
 */

import { Animated } from 'react-native';

export interface CategoryArticle {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  categoryId: string;
}

export interface CategoryDetailState {
  articles: CategoryArticle[];
  // Animation values
  headerOpacity: Animated.Value;
  contentOpacity: Animated.Value;
  contentTranslateY: Animated.Value;
}

