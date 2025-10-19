/**
 * Create Post Types
 */

export interface ImageAsset {
  uri: string;
  fileName?: string;
  type?: string;
  fileSize?: number;
  width?: number;
  height?: number;
}

export interface CreatePostState {
  content: string;
  images: ImageAsset[];
  isLoading: boolean;
  error: string | null;
  isUploading: boolean;
  userName: string;
  userAvatar: string | null;
}

export interface CreatePostProps {}

