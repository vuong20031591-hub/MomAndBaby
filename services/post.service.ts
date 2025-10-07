/**
 * Post Service
 * Community feed API endpoints
 */

import apiClient, { APIResponse, handleAPIError } from './api';

/**
 * Post type
 */
export interface Post {
  _id: string;
  author: {
    _id: string;
    fullName: string;
    avatar?: string;
    role: string;
  };
  content: string;
  images?: string[];
  visibility: 'public' | 'friends' | 'private';
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  isLiked?: boolean;
  isBookmarked?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Comment type
 */
export interface Comment {
  _id: string;
  author: {
    _id: string;
    fullName: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Create post request
 */
export interface CreatePostRequest {
  content: string;
  images?: string[];
  visibility?: 'public' | 'friends' | 'private';
}

/**
 * Get posts request
 */
export interface GetPostsRequest {
  page?: number;
  limit?: number;
  userId?: string;
}

/**
 * Get posts response
 */
export interface GetPostsResponse {
  posts: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Get comments response
 */
export interface GetCommentsResponse {
  comments: Comment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Post Service
 */
class PostService {
  /**
   * Get feed posts
   */
  async getFeed(params: GetPostsRequest = {}): Promise<GetPostsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetPostsResponse>>('/posts/feed', {
        params,
      });
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get post by ID
   */
  async getPostById(postId: string): Promise<Post> {
    try {
      const response = await apiClient.get<APIResponse<Post>>(`/posts/${postId}`);
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Create post
   */
  async createPost(data: CreatePostRequest): Promise<Post> {
    try {
      const response = await apiClient.post<APIResponse<Post>>('/posts', data);
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Update post
   */
  async updatePost(postId: string, data: Partial<CreatePostRequest>): Promise<Post> {
    try {
      const response = await apiClient.put<APIResponse<Post>>(`/posts/${postId}`, data);
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Delete post
   */
  async deletePost(postId: string): Promise<void> {
    try {
      await apiClient.delete(`/posts/${postId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Like post
   */
  async likePost(postId: string): Promise<void> {
    try {
      await apiClient.post(`/posts/${postId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Unlike post
   */
  async unlikePost(postId: string): Promise<void> {
    try {
      await apiClient.delete(`/posts/${postId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get post comments
   */
  async getComments(postId: string, page = 1, limit = 20): Promise<GetCommentsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetCommentsResponse>>(
        `/posts/${postId}/comments`,
        {
          params: { page, limit },
        }
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Add comment
   */
  async addComment(postId: string, content: string): Promise<Comment> {
    try {
      const response = await apiClient.post<APIResponse<Comment>>(
        `/posts/${postId}/comments`,
        { content }
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(postId: string, commentId: string): Promise<void> {
    try {
      await apiClient.delete(`/posts/${postId}/comments/${commentId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Share post
   */
  async sharePost(postId: string): Promise<void> {
    try {
      await apiClient.post(`/posts/${postId}/share`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Bookmark post
   */
  async bookmarkPost(postId: string): Promise<void> {
    try {
      await apiClient.post(`/posts/${postId}/bookmark`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Remove bookmark
   */
  async removeBookmark(postId: string): Promise<void> {
    try {
      await apiClient.delete(`/posts/${postId}/bookmark`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get bookmarked posts
   */
  async getBookmarks(page = 1, limit = 20): Promise<GetPostsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetPostsResponse>>('/posts/bookmarks', {
        params: { page, limit },
      });
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Upload post images
   */
  async uploadImages(files: any[]): Promise<string[]> {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append('images', file);
      });

      const response = await apiClient.post<APIResponse<{ urls: string[] }>>(
        '/posts/upload-images',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data!.urls;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new PostService();

