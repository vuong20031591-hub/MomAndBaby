/**
 * Home Screen Types
 * TypeScript interfaces cho màn hình Home
 */

/**
 * Quick Action Item
 */
export interface QuickActionItem {
  id: string;
  title: string;
  icon: string; // Icon name from @expo/vector-icons
  onPress: () => void;
}

/**
 * Week Button Data
 */
export interface WeekData {
  weekNumber: number;
  isCurrent: boolean;
  dateRange?: string;
}

/**
 * Community Post Author
 */
export interface PostAuthor {
  id: string;
  name: string;
  avatar: any; // { uri: string } or require() image
  role?: string;
}

/**
 * Community Post Comment
 */
export interface PostComment {
  id: string;
  author: PostAuthor;
  content: string;
  likes: number;
  timestamp: string;
}

/**
 * Community Post
 */
export interface CommunityPost {
  id: string;
  author: PostAuthor;
  timestamp: string;
  content: string;
  image?: any; // require() image - DEPRECATED, use images
  images?: string[]; // Array of image URLs
  likes: number;
  comments: number;
  shares?: number;
  isLiked: boolean;
  isBookmarked?: boolean;
  commentsList?: PostComment[];
  showComments?: boolean; // Toggle inline comment section
  visibility?: 'public' | 'family' | 'private';
  allowComments?: boolean;
}

/**
 * Home Screen State
 */
export interface HomeScreenState {
  currentWeek: number;
  posts: CommunityPost[];
  isRefreshing: boolean;
}

/**
 * Tab Icon Props
 */
export interface TabIconProps {
  focused: boolean;
  color: string;
  size: number;
}

