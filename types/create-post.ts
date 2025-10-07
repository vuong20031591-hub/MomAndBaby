/**
 * Create Post Types
 */

export interface CreatePostState {
  content: string;
  images: string[];
  isLoading: boolean;
}

export interface CreatePostProps {
  userName?: string;
  userAvatar?: string;
}

