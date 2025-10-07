/**
 * useAuth Hook
 * Authentication state and methods
 */

import { useState, useEffect, useCallback } from 'react';
import { authService, getAccessToken, clearTokens } from '@/services';
import type {
  SendOTPRequest,
  SendOTPResponse,
  VerifyOTPRequest,
  VerifyOTPResponse,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
} from '@/services';

/**
 * Auth state
 */
interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
  error: string | null;
}

/**
 * useAuth hook
 */
export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    error: null,
  });

  /**
   * Check if user is authenticated
   */
  const checkAuth = useCallback(async () => {
    try {
      const token = await getAccessToken();
      
      if (!token) {
        setState((prev) => ({ ...prev, isAuthenticated: false, isLoading: false }));
        return;
      }

      // Get current user
      const user = await authService.getCurrentUser();
      setState({
        isAuthenticated: true,
        isLoading: false,
        user,
        error: null,
      });
    } catch (error: any) {
      setState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: error.message,
      });
    }
  }, []);

  /**
   * Send OTP
   */
  const sendOTP = useCallback(async (data: SendOTPRequest): Promise<SendOTPResponse> => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await authService.sendOTP(data);
      setState((prev) => ({ ...prev, isLoading: false }));
      return result;
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Resend OTP
   */
  const resendOTP = useCallback(async (sessionId: string): Promise<SendOTPResponse> => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await authService.resendOTP(sessionId);
      setState((prev) => ({ ...prev, isLoading: false }));
      return result;
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Verify OTP
   */
  const verifyOTP = useCallback(async (data: VerifyOTPRequest): Promise<VerifyOTPResponse> => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await authService.verifyOTP(data);
      setState((prev) => ({ ...prev, isLoading: false }));
      return result;
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Register
   */
  const register = useCallback(async (data: RegisterRequest): Promise<RegisterResponse> => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await authService.register(data);
      setState({
        isAuthenticated: true,
        isLoading: false,
        user: result.user,
        error: null,
      });
      return result;
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Login
   */
  const login = useCallback(async (data: LoginRequest): Promise<LoginResponse> => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const result = await authService.login(data);
      setState({
        isAuthenticated: true,
        isLoading: false,
        user: result.user,
        error: null,
      });
      return result;
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Logout
   */
  const logout = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      await authService.logout();
      setState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: null,
      });
    } catch (error: any) {
      // Clear state even if API call fails
      setState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: error.message,
      });
    }
  }, []);

  /**
   * Update profile
   */
  const updateProfile = useCallback(async (data: any) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const updatedUser = await authService.updateProfile(data);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        user: updatedUser,
      }));
      return updatedUser;
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Change password
   */
  const changePassword = useCallback(async (oldPassword: string, newPassword: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      await authService.changePassword(oldPassword, newPassword);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Reset password
   */
  const resetPassword = useCallback(async (sessionId: string, newPassword: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      await authService.resetPassword(sessionId, newPassword);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false, error: error.message }));
      throw error;
    }
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Check auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return {
    ...state,
    sendOTP,
    resendOTP,
    verifyOTP,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    resetPassword,
    clearError,
    checkAuth,
  };
};

