/**
 * Article Detail Types
 */

import { Animated } from 'react-native';

export interface ArticleContent {
  type: 'heading' | 'paragraph' | 'image';
  content: string;
  level?: number; // For headings: 1, 2, 3
}

export interface ArticleDetail {
  id: string;
  title: string;
  categoryId: string;
  categoryTitle: string;
  contents: ArticleContent[];
  tags: string[];
  references: string[];
  likes: number;
  comments: number;
  isLiked: boolean;
}

export interface ArticleDetailState {
  article: ArticleDetail | null;
  isLiked: boolean;
  likes: number;
  // Animation values
  contentOpacity: Animated.Value;
  contentTranslateY: Animated.Value;
}

