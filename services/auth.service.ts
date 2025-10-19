/**
 * Auth Service
 * Authentication API endpoints
 */

import apiClient, { APIResponse, clearTokens, getAccessToken, handleAPIError, saveTokens } from './api';

/**
 * Send OTP Request
 */
export interface SendOTPRequest {
  phone: string;
  purpose: 'register' | 'login' | 'reset_password';
}

/**
 * Send OTP Response
 */
export interface SendOTPResponse {
  sessionId: string;
  expiresAt: string;
}

/**
 * Verify OTP Request
 */
export interface VerifyOTPRequest {
  sessionId: string;
  otp: string;
}

/**
 * Verify OTP Response
 */
export interface VerifyOTPResponse {
  success: boolean;
  phone: string;
  purpose: string;
}

/**
 * Register Request
 */
export interface RegisterRequest {
  phone: string;
  password: string;
  fullName: string;
  role: 'pregnant' | 'family';
  sessionId: string;
  pregnancyInfo?: {
    dueDate: Date;
    currentWeek: number;
    babyName?: string;
  };
}

/**
 * Register Response
 */
export interface RegisterResponse {
  user: {
    id: string;
    phone: string;
    fullName: string;
    role: string;
    isVerified: boolean;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

/**
 * Login Request
 */
export interface LoginRequest {
  phone: string;
  password: string;
  expectedRole?: 'pregnant' | 'family';
}

/**
 * Login Response
 */
export interface LoginResponse {
  user: {
    id: string;
    phone: string;
    name?: string;
    fullName?: string;
    role: string;
    avatar?: string;
    isVerified: boolean;
  };
  accessToken: string;
  refreshToken: string;
}

/**
 * Auth Service
 */
class AuthService {
  /**
   * Send OTP
   */
  async sendOTP(data: SendOTPRequest): Promise<SendOTPResponse> {
    try {
      const response = await apiClient.post<APIResponse<SendOTPResponse>>(
        '/auth/send-otp',
        data
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Resend OTP
   */
  async resendOTP(sessionId: string, phone?: string, purpose?: string): Promise<SendOTPResponse> {
    try {
      const response = await apiClient.post<APIResponse<SendOTPResponse>>(
        '/auth/resend-otp',
        { sessionId, phone, purpose }
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Verify OTP
   */
  async verifyOTP(data: VerifyOTPRequest): Promise<VerifyOTPResponse> {
    try {
      const response = await apiClient.post<APIResponse<VerifyOTPResponse>>(
        '/auth/verify-otp',
        data
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Register
   */
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    try {
      const response = await apiClient.post<APIResponse<RegisterResponse>>(
        '/auth/register',
        data
      );
      
      const result = response.data.data!;
      
      // Save tokens
      await saveTokens(result.tokens.accessToken, result.tokens.refreshToken);
      
      return result;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Login
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await apiClient.post<APIResponse<LoginResponse>>(
        '/auth/login',
        data
      );

      const result = response.data.data!;

      // Save tokens
      await saveTokens(result.accessToken, result.refreshToken);

      return result;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
      await clearTokens();
    } catch (error) {
      // Clear tokens even if API call fails
      await clearTokens();
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<any> {
    try {
      const response = await apiClient.get<APIResponse>('/auth/me');
      return response.data.data.user;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Upload avatar image
   */
  async uploadAvatar(imageUri: string): Promise<string> {
    try {
      // Get access token from AsyncStorage
      const token = await getAccessToken();

      if (!token) {
        throw new Error('Chưa đăng nhập. Vui lòng đăng nhập lại.');
      }

      const uploadUrl = `${apiClient.defaults.baseURL}/auth/upload-avatar`;
      console.log('[AuthService] Upload URL:', uploadUrl);
      console.log('[AuthService] Image URI:', imageUri);
      console.log('[AuthService] Has token:', !!token);

      const formData = new FormData();
      formData.append('avatar', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as any);

      console.log('[AuthService] Sending request...');
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type - let browser set it with boundary
        },
        body: formData,
      });

      console.log('[AuthService] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[AuthService] Error response:', errorText);
        let errorMessage = 'Upload avatar thất bại';
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('[AuthService] Upload successful:', data.data.avatarUrl);
      return data.data.avatarUrl;
    } catch (error: any) {
      console.error('[AuthService] Upload error:', error);
      throw new Error(error.message || 'Upload avatar thất bại');
    }
  }

  /**
   * Update profile
   */
  async updateProfile(data: { name?: string; email?: string; bio?: string; avatar?: string; dueDate?: string | null }): Promise<any> {
    try {
      const response = await apiClient.put<APIResponse>('/auth/profile', data);
      return response.data.data.user;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Change password
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      await apiClient.put('/auth/change-password', {
        oldPassword,
        newPassword,
      });
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Reset password (with OTP)
   */
  async resetPassword(sessionId: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post('/auth/reset-password', {
        sessionId,
        newPassword,
      });
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Delete account
   */
  async deleteAccount(password?: string): Promise<void> {
    try {
      await apiClient.delete('/auth/account', {
        data: { password },
      });
      // Clear tokens after successful deletion
      await clearTokens();
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new AuthService();

