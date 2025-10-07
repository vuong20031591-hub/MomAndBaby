/**
 * Handbook Search Types
 */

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
}

