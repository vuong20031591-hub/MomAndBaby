/**
 * Auth Service
 * Authentication API endpoints
 */

import apiClient, { APIResponse, clearTokens, handleAPIError, saveTokens } from './api';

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
}

/**
 * Login Response
 */
export interface LoginResponse {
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
      await saveTokens(result.tokens.accessToken, result.tokens.refreshToken);
      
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
      return response.data.data;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Update profile
   */
  async updateProfile(data: any): Promise<any> {
    try {
      const response = await apiClient.put<APIResponse>('/auth/profile', data);
      return response.data.data;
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
}

export default new AuthService();

