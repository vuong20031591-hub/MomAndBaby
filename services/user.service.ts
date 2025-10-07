/**
 * User Service
 * User management API endpoints
 */

import apiClient, { APIResponse, handleAPIError } from './api';

/**
 * User type
 */
export interface User {
  _id: string;
  phone: string;
  fullName: string;
  role: 'pregnant' | 'family';
  isVerified: boolean;
  avatar?: string;
  bio?: string;
  pregnancyInfo?: {
    dueDate: Date;
    currentWeek: number;
    babyName?: string;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Search users request
 */
export interface SearchUsersRequest {
  query: string;
  role?: 'pregnant' | 'family';
  page?: number;
  limit?: number;
}

/**
 * Search users response
 */
export interface SearchUsersResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * User Service
 */
class UserService {
  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<User> {
    try {
      const response = await apiClient.get<APIResponse<User>>(`/users/${userId}`);
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Search users
   */
  async searchUsers(params: SearchUsersRequest): Promise<SearchUsersResponse> {
    try {
      const response = await apiClient.get<APIResponse<SearchUsersResponse>>('/users/search', {
        params,
      });
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await apiClient.put<APIResponse<User>>('/users/profile', data);
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Upload avatar
   */
  async uploadAvatar(file: any): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await apiClient.post<APIResponse<{ url: string }>>(
        '/users/avatar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data!.url;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId: string): Promise<any> {
    try {
      const response = await apiClient.get<APIResponse>(`/users/${userId}/stats`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new UserService();

