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
  avatar: any; // require() image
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
  image?: any; // require() image
  likes: number;
  comments: number;
  isLiked: boolean;
  commentsList?: PostComment[];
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

