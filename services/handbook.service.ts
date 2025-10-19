/**
 * Handbook Service
 * API calls cho cẩm nang
 */

import apiClient, { APIResponse, handleAPIError } from './api';

/**
 * Category Interface
 */
export interface HandbookCategory {
  _id: string;
  categoryId: string;
  title: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
  articlesCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Article Interface
 */
export interface HandbookArticle {
  _id: string;
  articleId: string;
  categoryId: string;
  title: string;
  description: string;
  thumbnail: string;
  tags: string[];
  references: string[];
  likes: number;
  comments: number;
  views: number;
  engagement?: {
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    viewsCount: number;
  };
  isPublished: boolean;
  allowComments?: boolean;
  order: number;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  // Engagement status (populated by API)
  isLiked?: boolean;
}

/**
 * Article Detail Interface
 */
export interface ContentBlock {
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'quote';
  content: string;
  level?: number;
}

export interface HandbookArticleDetail extends HandbookArticle {
  contents: ContentBlock[];
  category?: {
    _id: string;
    categoryId: string;
    title: string;
  };
}

/**
 * Comment Interface
 */
export interface HandbookComment {
  _id: string;
  articleId: string;
  author: {
    _id: string;
    fullName: string;
    avatar?: string;
  };
  content: string;
  parentCommentId?: string;
  replyToUserId?: string;
  replyToUser?: {
    _id: string;
    fullName: string;
  };
  likesCount: number;
  repliesCount: number;
  isActive: boolean;
  isEdited: boolean;
  editedAt?: string;
  createdAt: string;
  updatedAt: string;
  // Engagement status (populated by API)
  isLiked?: boolean;
  // Nested replies
  replies?: HandbookComment[];
  showReplies?: boolean; // UI state for showing/hiding replies
}

/**
 * Pagination Interface
 */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

/**
 * Get Categories Response
 */
export interface GetCategoriesResponse {
  success: boolean;
  data: HandbookCategory[];
}

/**
 * Get Articles by Category Response
 */
export interface GetArticlesByCategoryResponse {
  success: boolean;
  data: {
    category: HandbookCategory;
    articles: HandbookArticle[];
    pagination: Pagination;
  };
}

/**
 * Get Article Detail Response
 */
export interface GetArticleDetailResponse {
  success: boolean;
  data: HandbookArticleDetail;
}

/**
 * Search Articles Response
 */
export interface SearchArticlesResponse {
  success: boolean;
  data: {
    query: string;
    articles: HandbookArticle[];
    pagination: Pagination;
  };
}

/**
 * Get Comments Response
 */
export interface GetCommentsResponse {
  comments: HandbookComment[];
  pagination: Pagination;
}

class HandbookService {
  /**
   * Get all categories
   */
  async getCategories(): Promise<HandbookCategory[]> {
    try {
      const response = await apiClient.get<GetCategoriesResponse>('/handbook/categories');
      return response.data.data;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get category by ID
   */
  async getCategory(categoryId: string): Promise<HandbookCategory> {
    try {
      const response = await apiClient.get<APIResponse<HandbookCategory>>(
        `/handbook/categories/${categoryId}`
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get articles by category
   */
  async getArticlesByCategory(
    categoryId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<GetArticlesByCategoryResponse['data']> {
    try {
      const response = await apiClient.get<GetArticlesByCategoryResponse>(
        `/handbook/categories/${categoryId}/articles`,
        {
          params: { page, limit },
        }
      );
      return response.data.data;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get article detail by ID
   */
  async getArticleDetail(articleId: string): Promise<HandbookArticleDetail> {
    try {
      const response = await apiClient.get<GetArticleDetailResponse>(
        `/handbook/articles/${articleId}`
      );
      return response.data.data;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get all articles with filters
   */
  async getAllArticles(params?: {
    page?: number;
    limit?: number;
    categoryId?: string;
    search?: string;
    tags?: string[];
  }): Promise<{ articles: HandbookArticle[]; pagination: Pagination }> {
    try {
      const response = await apiClient.get<APIResponse<{
        articles: HandbookArticle[];
        pagination: Pagination;
      }>>('/handbook/articles', {
        params,
      });
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Search articles
   */
  async searchArticles(
    query: string,
    categoryId?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<SearchArticlesResponse['data']> {
    try {
      const response = await apiClient.get<SearchArticlesResponse>('/handbook/search', {
        params: { q: query, categoryId, page, limit },
      });
      return response.data.data;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Like an article
   */
  async likeArticle(articleId: string): Promise<void> {
    try {
      await apiClient.post(`/handbook/articles/${articleId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Unlike an article
   */
  async unlikeArticle(articleId: string): Promise<void> {
    try {
      await apiClient.delete(`/handbook/articles/${articleId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get article comments
   */
  async getComments(
    articleId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<GetCommentsResponse> {
    try {
      const response = await apiClient.get<APIResponse<any>>(
        `/handbook/articles/${articleId}/comments`,
        {
          params: { page, limit },
        }
      );
      const data = response.data.data!;

      // Transform backend format (authorId.name) to frontend format (author.fullName)
      const transformedComments = data.comments.map((c: any) => ({
        _id: c._id,
        articleId: c.articleId,
        author: {
          _id: c.author?._id || c.authorId?._id || 'unknown',
          fullName: c.author?.name || c.authorId?.name || 'Unknown User',
          avatar: c.author?.avatar || c.authorId?.avatar || null,
        },
        content: c.content,
        parentCommentId: c.parentCommentId,
        replyToUserId: c.replyToUserId,
        likesCount: c.likesCount || 0,
        repliesCount: c.repliesCount || 0,
        isActive: c.isActive,
        isEdited: c.isEdited || false,
        editedAt: c.editedAt,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        isLiked: c.isLiked || false,
        replies: c.replies ? c.replies.map((r: any) => ({
          _id: r._id,
          articleId: r.articleId,
          author: {
            _id: r.author?._id || r.authorId?._id || 'unknown',
            fullName: r.author?.name || r.authorId?.name || 'Unknown User',
            avatar: r.author?.avatar || r.authorId?.avatar || null,
          },
          content: r.content,
          parentCommentId: r.parentCommentId,
          replyToUserId: r.replyToUserId,
          likesCount: r.likesCount || 0,
          repliesCount: r.repliesCount || 0,
          isActive: r.isActive,
          isEdited: r.isEdited || false,
          editedAt: r.editedAt,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
          isLiked: r.isLiked || false,
        })) : [],
        showReplies: true, // Auto show replies (like Post)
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
   * Add comment to article
   */
  async addComment(
    articleId: string,
    content: string,
    parentCommentId?: string,
    replyToUserId?: string
  ): Promise<HandbookComment> {
    try {
      const requestBody: any = { content };
      if (parentCommentId) {
        requestBody.parentCommentId = parentCommentId;
      }
      if (replyToUserId) {
        requestBody.replyToUserId = replyToUserId;
      }

      const response = await apiClient.post<APIResponse<{ comment: HandbookComment }>>(
        `/handbook/articles/${articleId}/comments`,
        requestBody
      );
      return response.data.data!.comment;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Edit comment
   */
  async editComment(commentId: string, content: string): Promise<HandbookComment> {
    try {
      const response = await apiClient.put<APIResponse<{ comment: HandbookComment }>>(
        `/handbook/comments/${commentId}`,
        { content }
      );
      return response.data.data!.comment;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(commentId: string): Promise<void> {
    try {
      await apiClient.delete(`/handbook/comments/${commentId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get comment replies
   */
  async getCommentReplies(commentId: string): Promise<{ replies: HandbookComment[] }> {
    try {
      const response = await apiClient.get<APIResponse<any>>(
        `/handbook/comments/${commentId}/replies`
      );
      const data = response.data.data!;

      // Transform backend format (authorId.name) to frontend format (author.fullName)
      const transformedReplies = data.replies.map((r: any) => ({
        _id: r._id,
        articleId: r.articleId,
        author: {
          _id: r.author?._id || r.authorId?._id || 'unknown',
          fullName: r.author?.name || r.authorId?.name || 'Unknown User',
          avatar: r.author?.avatar || r.authorId?.avatar || null,
        },
        content: r.content,
        parentCommentId: r.parentCommentId,
        replyToUserId: r.replyToUserId,
        likesCount: r.likesCount || 0,
        repliesCount: r.repliesCount || 0,
        isActive: r.isActive,
        isEdited: r.isEdited || false,
        editedAt: r.editedAt,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        isLiked: r.isLiked || false,
      }));

      return {
        replies: transformedReplies,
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
      await apiClient.post(`/handbook/comments/${commentId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Unlike comment
   */
  async unlikeComment(commentId: string): Promise<void> {
    try {
      await apiClient.delete(`/handbook/comments/${commentId}/like`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Share article
   */
  async shareArticle(articleId: string): Promise<void> {
    try {
      await apiClient.post(`/handbook/articles/${articleId}/share`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new HandbookService();

