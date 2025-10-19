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
  visibility: 'public' | 'family' | 'private';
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
  likesCount: number;
  repliesCount: number;
  isLiked: boolean;
  isEdited: boolean;
  editedAt?: string;
  parentCommentId?: string;
  replies?: Comment[];
  showReplies?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Create post request
 */
export interface CreatePostRequest {
  content: string;
  images?: string[];
  visibility?: 'public' | 'family' | 'private';
  allowComments?: boolean;
  tags?: string[];
  category?: 'pregnancy_tips' | 'baby_care' | 'health' | 'general';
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
   * Test network connectivity
   */
  private async testConnection(baseURL: string): Promise<boolean> {
    try {
      const testUrl = baseURL.replace('/api', '/health');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(testUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.warn('[PostService] Connection test failed:', error);
      return false;
    }
  }
  /**
   * Get feed posts
   */
  async getFeed(params: GetPostsRequest = {}): Promise<GetPostsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetPostsResponse>>('/posts', {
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
      const response = await apiClient.post<APIResponse<{ post: Post }>>('/posts', data);
      return response.data.data!.post;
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
      const response = await apiClient.get<APIResponse<any>>(
        `/posts/${postId}/comments`,
        {
          params: { page, limit },
        }
      );
      const data = response.data.data!;
      console.log('[PostService] Get comments raw response:', JSON.stringify(data, null, 2));
      
      // Transform backend format to frontend format
      const transformedComments = data.comments.map((c: any) => ({
        _id: c._id,
        author: {
          _id: c.authorId?._id || 'unknown',
          fullName: c.authorId?.name || 'Unknown User',
          avatar: c.authorId?.avatar || null,
        },
        content: c.content,
        likesCount: c.likesCount || 0,
        repliesCount: c.repliesCount || 0,
        isLiked: c.isLiked || false,
        isEdited: c.isEdited || false,
        editedAt: c.editedAt,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        // Transform replies
        replies: c.replies ? c.replies.map((r: any) => ({
          _id: r._id,
          author: {
            _id: r.authorId?._id || 'unknown',
            fullName: r.authorId?.name || 'Unknown User',
            avatar: r.authorId?.avatar || null,
          },
          content: r.content,
          likesCount: r.likesCount || 0,
          repliesCount: r.repliesCount || 0,
          isLiked: r.isLiked || false,
          isEdited: r.isEdited || false,
          editedAt: r.editedAt,
          parentCommentId: r.parentCommentId,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })) : [],
        showReplies: true, // Auto show replies
      }));
      
      return {
        comments: transformedComments,
        pagination: data.pagination,
      };
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Add comment
   */
  async addComment(postId: string, content: string, parentCommentId?: string): Promise<Comment> {
    try {
      // Build request body - only include parentCommentId if provided
      const requestBody: any = { content };
      if (parentCommentId) {
        requestBody.parentCommentId = parentCommentId;
      }
      
      const response = await apiClient.post<APIResponse<{ comment: any }>>(
        `/posts/${postId}/comments`,
        requestBody
      );
      const rawComment = response.data.data!.comment;
      console.log('[PostService] Add comment raw response:', JSON.stringify(rawComment, null, 2));
      
      // Transform backend format to frontend format
      return {
        _id: rawComment._id,
        author: {
          _id: rawComment.authorId?._id || 'unknown',
          fullName: rawComment.authorId?.name || 'Unknown User',
          avatar: rawComment.authorId?.avatar || null,
        },
        content: rawComment.content,
        likesCount: rawComment.likesCount || 0,
        repliesCount: rawComment.repliesCount || 0,
        isLiked: rawComment.isLiked || false,
        isEdited: rawComment.isEdited || false,
        editedAt: rawComment.editedAt,
        parentCommentId: rawComment.parentCommentId,
        createdAt: rawComment.createdAt,
        updatedAt: rawComment.updatedAt,
      };
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(commentId: string): Promise<void> {
    try {
      await apiClient.delete(`/comments/${commentId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Edit comment
   */
  async editComment(commentId: string, content: string): Promise<Comment> {
    try {
      const response = await apiClient.put<APIResponse<{ comment: any }>>(
        `/comments/${commentId}`,
        { content }
      );
      const rawComment = response.data.data!.comment;
      
      return {
        _id: rawComment._id,
        author: {
          _id: rawComment.authorId?._id || 'unknown',
          fullName: rawComment.authorId?.name || 'Unknown User',
          avatar: rawComment.authorId?.avatar || null,
        },
        content: rawComment.content,
        likesCount: rawComment.likesCount || 0,
        repliesCount: rawComment.repliesCount || 0,
        isLiked: rawComment.isLiked || false,
        isEdited: rawComment.isEdited || false,
        editedAt: rawComment.editedAt,
        createdAt: rawComment.createdAt,
        updatedAt: rawComment.updatedAt,
      };
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Like comment
   */
  async likeComment(commentId: string): Promise<void> {
    try {
      await apiClient.post(`/comments/${commentId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Unlike comment
   */
  async unlikeComment(commentId: string): Promise<void> {
    try {
      await apiClient.delete(`/comments/${commentId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get comment replies
   */
  async getCommentReplies(commentId: string, page = 1, limit = 10): Promise<GetCommentsResponse> {
    try {
      const response = await apiClient.get<APIResponse<any>>(
        `/comments/${commentId}/replies`,
        { params: { page, limit } }
      );
      const data = response.data.data!;
      
      const transformedReplies = data.replies.map((r: any) => ({
        _id: r._id,
        author: {
          _id: r.authorId._id,
          fullName: r.authorId.name,
          avatar: r.authorId.avatar,
        },
        content: r.content,
        likesCount: r.likesCount || 0,
        repliesCount: r.repliesCount || 0,
        isLiked: r.isLiked || false,
        isEdited: r.isEdited || false,
        editedAt: r.editedAt,
        parentCommentId: r.parentCommentId,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
      
      return {
        comments: transformedReplies,
        pagination: data.pagination,
      };
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Report post
   */
  async reportPost(postId: string, reason: string, details?: string): Promise<void> {
    try {
      await apiClient.post(`/posts/${postId}/report`, {
        reason,
        details: details || '',
      });
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Hide post from feed
   */
  async hidePost(postId: string): Promise<void> {
    try {
      await apiClient.post(`/posts/${postId}/hide`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get comment likes
   */
  async getCommentLikes(commentId: string, page = 1, limit = 20): Promise<{
    likes: Array<{ _id: string; name: string; avatar?: string }>;
    pagination: any;
  }> {
    try {
      const response = await apiClient.get<APIResponse<any>>(
        `/comments/${commentId}/likes`,
        { params: { page, limit } }
      );
      return response.data.data!;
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
   * Get user's posts
   */
  async getUserPosts(userId: string, page = 1, limit = 20): Promise<GetPostsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetPostsResponse>>('/posts', {
        params: { userId, page, limit },
      });
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get liked posts
   */
  async getLikedPosts(page = 1, limit = 20): Promise<GetPostsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetPostsResponse>>('/posts/liked', {
        params: { page, limit },
      });
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Save post (alias for bookmarkPost)
   */
  async savePost(postId: string): Promise<void> {
    return this.bookmarkPost(postId);
  }

  /**
   * Unsave post (alias for removeBookmark)
   */
  async unsavePost(postId: string): Promise<void> {
    return this.removeBookmark(postId);
  }

  /**
   * Upload post images using modern fetch API with FormData
   */
  async uploadImages(images: Array<{ uri: string; fileName?: string }>): Promise<string[]> {
    try {
      console.log('[PostService] Uploading images:', images.length);

      if (!images || images.length === 0) {
        console.log('[PostService] No images to upload');
        return [];
      }

      // Get token
      const token = await import('./api').then(m => m.getAccessToken());
      if (!token) {
        throw new Error('Chưa đăng nhập. Vui lòng đăng nhập lại.');
      }

      // Get API URL - Use same configuration as main API client
      let baseURL: string;
      try {
        // Import the API client to get the same base URL
        const { default: apiClient } = await import('./api');
        baseURL = apiClient.defaults.baseURL || 'http://172.31.98.232:5001/api';
        console.log('[PostService] Using API client base URL:', baseURL);
      } catch (importError) {
        console.log('[PostService] Could not import API client, using fallback URL');
        // Fallback to same IP as in api.ts
        baseURL = 'http://172.31.98.232:5001/api';
      }

      const uploadURL = `${baseURL}/posts/upload-images`;
      console.log('[PostService] Upload URL:', uploadURL);
      console.log('[PostService] Base URL:', baseURL);
      console.log('[PostService] Token available:', !!token);

      // Test connection first
      const isConnected = await this.testConnection(baseURL);
      if (!isConnected) {
        console.warn('[PostService] Server connection test failed, but continuing with upload...');
      } else {
        console.log('[PostService] Server connection test successful');
      }

      // Create FormData for all images - React Native compatible way
      const formData = new FormData();

      // Add all images to FormData
      for (let i = 0; i < images.length; i++) {
        const image = images[i];

        // Validate image URI
        if (!image.uri) {
          console.error('[PostService] Invalid image URI at index', i);
          continue;
        }

        // Extract file extension
        const uriParts = image.uri.split('.');
        const fileType = uriParts[uriParts.length - 1].toLowerCase();

        // Validate and convert file type
        let finalFileType = fileType;
        const allowedTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic'];

        if (!allowedTypes.includes(fileType)) {
          console.error('[PostService] Invalid file type:', fileType);
          continue;
        }

        // Convert HEIC to JPEG for compatibility
        if (fileType === 'heic') {
          finalFileType = 'jpeg';
          console.log('[PostService] Converting HEIC to JPEG for compatibility');
        }

        // Create file object for React Native - ensure proper format
        const fileName = image.fileName || `photo-${Date.now()}-${i}.${finalFileType}`;
        const mimeType = `image/${finalFileType === 'jpg' ? 'jpeg' : finalFileType}`;

        // React Native FormData format
        const fileObject = {
          uri: image.uri,
          name: fileName,
          type: mimeType,
        };

        console.log('[PostService] Adding image to FormData:', {
          index: i,
          name: fileName,
          type: mimeType,
          uri: image.uri.substring(0, 50) + '...',
          uriLength: image.uri.length
        });

        // Append to FormData with proper field name
        formData.append('images', fileObject as any);
      }

      // Validate FormData has content
      if (images.length === 0) {
        throw new Error('Không có ảnh hợp lệ để tải lên');
      }

      console.log('[PostService] FormData created with', images.length, 'images');

      // Debug FormData content
      console.log('[PostService] FormData entries:');
      try {
        // @ts-ignore - FormData entries might not be available in all environments
        for (let [key, value] of formData.entries()) {
          console.log(`[PostService] FormData key: ${key}, value type: ${typeof value}`);
        }
      } catch (debugError) {
        console.log('[PostService] Could not debug FormData entries');
      }

      // Use native fetch with FormData
      const response = await fetch(uploadURL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type - let fetch set it with boundary for multipart/form-data
          // 'Accept': 'application/json',
        },
        body: formData,
      });

      console.log('[PostService] Upload response status:', response.status);
      console.log('[PostService] Upload response headers:', response.headers);

      if (!response.ok) {
        let errorMessage = `Upload failed with status ${response.status}`;
        try {
          const errorText = await response.text();
          console.error('[PostService] Error response text:', errorText);

          // Try to parse error as JSON
          try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorJson.error || errorMessage;
          } catch (parseError) {
            errorMessage = errorText || errorMessage;
          }
        } catch (textError) {
          console.error('[PostService] Could not read error response:', textError);
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('[PostService] Upload success response:', data);

      if (!data.success || !data.data || !data.data.urls) {
        throw new Error('Invalid response format from server');
      }

      const urls = data.data.urls;
      console.log('[PostService] Upload success, URLs:', urls);

      return urls;
    } catch (error: any) {
      console.error('[PostService] Upload error:', error);

      // Safe error property access
      const errorMessage = error?.message || '';
      const errorStack = error?.stack || '';
      const errorName = error?.name || '';

      console.error('[PostService] Error message:', errorMessage);
      console.error('[PostService] Error name:', errorName);
      console.error('[PostService] Error stack:', errorStack);

      // Provide more specific error messages
      let userMessage = 'Không thể tải ảnh lên. Vui lòng thử lại.';

      if (errorMessage) {
        if (errorMessage.includes('Network request failed') || errorMessage.includes('fetch')) {
          userMessage = 'Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet.';
        } else if (errorMessage.includes('authentication') || errorMessage.includes('token')) {
          userMessage = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
        } else if (errorMessage.includes('413') || errorMessage.includes('too large')) {
          userMessage = 'File ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn.';
        } else if (errorMessage.includes('400') || errorMessage.includes('invalid')) {
          userMessage = 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, PNG, GIF, WebP.';
        } else if (errorMessage.includes('500') || errorMessage.includes('server')) {
          userMessage = 'Lỗi server. Vui lòng thử lại sau.';
        } else if (errorMessage.includes('Cannot read property') || errorMessage.includes('undefined')) {
          userMessage = 'Lỗi ứng dụng. Vui lòng khởi động lại ứng dụng.';
        }
      }

      throw new Error(userMessage);
    }
  }
}

export default new PostService();

