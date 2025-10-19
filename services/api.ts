/**
 * API Client
 * Axios instance with interceptors for authentication
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { Platform } from 'react-native';
import { isPhysicalDevice } from './device-utils';

// API Configuration
// iOS Simulator: use localhost
// Android Emulator: use 10.0.2.2
// Physical Device: use your computer's IP (find with: ipconfig or ifconfig)

const getDevApiUrl = () => {
  // ============ CHỌN MỘT TRONG 3 TÙY THEO THIẾT BỊ ============

  if (Platform.OS === 'android') {
    // Android Emulator
    console.log('[API] Using Android Emulator URL: 10.0.2.2');
    return 'http://192.168.1.65:5001/api';
  } else if (Platform.OS === 'ios') {
    // iOS - Check if simulator or physical device
    const isPhysical = isPhysicalDevice();

    if (!isPhysical) {
      // iOS Simulator: use localhost
      console.log('[API] Using iOS Simulator URL: localhost');
      return 'http://localhost:5001/api';
    } else {
      // Physical Device: use IP address
      // IMPORTANT: Update this IP if your backend server IP changes
      // If IP changes, also update:
      // 1. app.json - NSAppTransportSecurity.NSExceptionDomains
      // 2. backend/.env - CORS_ORIGIN
      console.log('[API] Using iOS Physical Device URL: 172.31.98.232');
      return 'http://172.31.98.232:5001/api';
    }
  } else {
    // Web or other platforms
    console.log('[API] Using Web/Other URL: localhost');
    return 'http://localhost:5001/api';
  }
};

const API_URL = __DEV__
  ? getDevApiUrl()
  : 'https://api.aubook.com/api'; // Production

// Export base URL (without /api suffix) for other services
export const API_BASE_URL = API_URL.replace('/api', '');

console.log('[API] Configured API URL:', API_URL);
console.log('[API] Platform:', Platform.OS);

// Storage keys
const TOKEN_KEY = '@aubook_access_token';
const REFRESH_TOKEN_KEY = '@aubook_refresh_token';

/**
 * Create axios instance
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000, // Default 30s timeout (will be overridden per request)
  headers: {
    'Content-Type': 'application/json',
  },
  // Default validateStatus - only 2xx are success
  validateStatus: (status) => {
    return status >= 200 && status < 300;
  },
});

/**
 * Request interceptor
 * Add access token to all requests
 */
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 * Handle token refresh on 401
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // If 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Get refresh token
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        
        if (!refreshToken) {
          throw new Error('Mật khẩu không chính xác');
        }

        // Refresh access token
        const response = await axios.post(`${API_URL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken } = response.data.data;

        // Save new access token
        await AsyncStorage.setItem(TOKEN_KEY, accessToken);

        // Retry original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout user
        await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_TOKEN_KEY]);
        // TODO: Navigate to login screen
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * API Response type
 */
export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * API Error type
 */
export interface APIErrorResponse {
  success: false;
  message: string;
  error?: string;
  errors?: {
    field: string;
    message: string;
  }[];
  statusCode: number;
}

/**
 * Handle API error
 */
export const handleAPIError = (error: any): string => {
  try {
    console.log('[handleAPIError] Processing error:', error);

    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<APIErrorResponse>;

      if (axiosError.response) {
        // Server responded with error
        const data = axiosError.response.data;
        console.log('[handleAPIError] Response data:', data);

        // If validation errors exist, format them
        if (data?.errors && Array.isArray(data.errors)) {
          const errorMessages = data.errors.map((err: any) =>
            `${err.field}: ${err.message}`
          ).join('\n');
          return errorMessages || 'Validation error occurred';
        }

        return data?.message || data?.error || 'Server error occurred';
      } else if (axiosError.request) {
        // Request made but no response
        return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.';
      }
    }

    // Fallback for any other error types
    return error?.message || error?.toString() || 'Đã xảy ra lỗi không xác định';
  } catch (handlingError) {
    // If error handling itself fails, return a safe fallback
    console.error('Error in handleAPIError:', handlingError);
    return 'Đã xảy ra lỗi không xác định';
  }
};

/**
 * Save tokens to storage
 */
export const saveTokens = async (accessToken: string, refreshToken: string): Promise<void> => {
  try {
    await AsyncStorage.multiSet([
      [TOKEN_KEY, accessToken],
      [REFRESH_TOKEN_KEY, refreshToken],
    ]);
  } catch (error) {
    console.error('Error saving tokens:', error);
    throw error;
  }
};

/**
 * Get access token
 */
export const getAccessToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
};

/**
 * Clear tokens
 */
export const clearTokens = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_TOKEN_KEY]);
  } catch (error) {
    console.error('Error clearing tokens:', error);
    throw error;
  }
};

export default apiClient;

