import { apiClient } from './client';
import type {
  LoginRequest,
  LoginResponse,
  UserQueryParams,
  PostQueryParams,
  ReportQueryParams,
  PaginatedResponse,
} from '@/types/api';
import type {
  User,
  Post,
  PostReport,
  HandbookCategory,
  HandbookArticle,
} from '@/types/models';

// Auth API
export const authAPI = {
  login: (data: LoginRequest) =>
    apiClient.post<LoginResponse>('/auth/login', data),
  
  logout: (refreshToken?: string) =>
    apiClient.post('/auth/logout', { refreshToken }),
  
  getMe: () =>
    apiClient.get<{ user: User }>('/auth/me'),
};

// Users API
export const usersAPI = {
  getAll: (params?: UserQueryParams) =>
    apiClient.get<PaginatedResponse<User>>('/admin/users', params),
  
  getById: (id: string) =>
    apiClient.get<{ user: User }>(`/admin/users/${id}`),
  
  update: (id: string, data: Partial<User>) =>
    apiClient.put<{ user: User }>(`/admin/users/${id}`, data),
  
  deactivate: (id: string) =>
    apiClient.put(`/admin/users/${id}/deactivate`),
  
  activate: (id: string) =>
    apiClient.put(`/admin/users/${id}/activate`),
  
  delete: (id: string) =>
    apiClient.delete(`/admin/users/${id}`),
};

// Posts API
export const postsAPI = {
  getAll: (params?: PostQueryParams) =>
    apiClient.get<PaginatedResponse<Post>>('/admin/posts', params),
  
  getById: (id: string) =>
    apiClient.get<{ post: Post }>(`/admin/posts/${id}`),
  
  delete: (id: string) =>
    apiClient.delete(`/admin/posts/${id}`),
  
  hide: (id: string) =>
    apiClient.put(`/admin/posts/${id}/hide`),
};

// Reports API
export const reportsAPI = {
  getAll: (params?: ReportQueryParams) =>
    apiClient.get<PaginatedResponse<PostReport>>('/admin/reports', params),
  
  getById: (id: string) =>
    apiClient.get<{ report: PostReport }>(`/admin/reports/${id}`),
  
  updateStatus: (id: string, status: string, action?: string, notes?: string) =>
    apiClient.put(`/admin/reports/${id}/status`, { status, action, notes }),
  
  dismiss: (id: string, notes?: string) =>
    apiClient.put(`/admin/reports/${id}/dismiss`, { notes }),
};

// Handbook API
export const handbookAPI = {
  // Categories
  getCategories: () =>
    apiClient.get<{ categories: HandbookCategory[] }>('/admin/handbook/categories'),
  
  createCategory: (data: Partial<HandbookCategory>) =>
    apiClient.post<{ category: HandbookCategory }>('/admin/handbook/categories', data),
  
  updateCategory: (id: string, data: Partial<HandbookCategory>) =>
    apiClient.put<{ category: HandbookCategory }>(`/admin/handbook/categories/${id}`, data),
  
  deleteCategory: (id: string) =>
    apiClient.delete(`/admin/handbook/categories/${id}`),
  
  // Articles
  getArticles: (params?: { categoryId?: string; page?: number; limit?: number; isPublished?: boolean }) =>
    apiClient.get<PaginatedResponse<HandbookArticle>>('/admin/handbook/articles', params),
  
  getArticleById: (id: string) =>
    apiClient.get<{ article: HandbookArticle }>(`/handbook/articles/${id}`),
  
  createArticle: (data: Partial<HandbookArticle>) =>
    apiClient.post<{ article: HandbookArticle }>('/admin/handbook/articles', data),
  
  updateArticle: (id: string, data: Partial<HandbookArticle>) =>
    apiClient.put<{ article: HandbookArticle }>(`/admin/handbook/articles/${id}`, data),
  
  deleteArticle: (id: string) =>
    apiClient.delete(`/admin/handbook/articles/${id}`),
  
  publishArticle: (id: string) =>
    apiClient.put(`/admin/handbook/articles/${id}/publish`),
  
  unpublishArticle: (id: string) =>
    apiClient.put(`/admin/handbook/articles/${id}/unpublish`),
  
  generateArticle: (categoryId: string, topic: string) =>
    apiClient.post<{ article: Partial<HandbookArticle> }>('/admin/handbook/generate', { categoryId, topic }),
  
  generateImage: (topic: string, title: string, style?: 'photorealistic' | 'illustration' | 'minimalist') =>
    apiClient.post('/admin/handbook/generate-image', { topic, title, style }),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () =>
    apiClient.get('/admin/dashboard/stats'),
  
  getRecentActivity: () =>
    apiClient.get('/admin/dashboard/activity'),
};
