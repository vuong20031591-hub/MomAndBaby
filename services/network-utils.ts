/**
 * Network Utilities
 * Helper functions for network connectivity and IP detection
 * Supports both iOS Simulator and physical devices
 */

import { Platform } from 'react-native';
import apiClient from './api';

/**
 * Test connection to a specific URL
 * Uses AbortController to implement timeout since fetch doesn't support timeout option
 */
export const testConnection = async (url: string, timeout = 5000): Promise<boolean> => {
  try {
    console.log(`[NetworkUtils] Testing connection to: ${url} (timeout: ${timeout}ms)`);

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      console.log(`[NetworkUtils] Connection test result: ${response.ok ? 'SUCCESS' : 'FAILED'} (status: ${response.status})`);
      return response.ok;
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      throw fetchError;
    }
  } catch (error: any) {
    console.warn(`[NetworkUtils] Connection test failed for ${url}:`, {
      code: error.code,
      message: error.message,
      errno: error.errno,
      name: error.name,
    });
    return false;
  }
};

/**
 * Get current network info and suggest IP addresses to try
 */
export const getNetworkSuggestions = () => {
  const suggestions = {
    physical: [
      '172.31.98.232', // Current detected IP
      '192.168.1.158', // Previous IP
      '192.168.1.100', // Common range
      '192.168.0.100', // Alternative range
      '10.0.0.100',    // Another common range
    ],
    emulator: {
      android: '10.0.2.2',
      ios: 'localhost',
    },
  };

  return suggestions;
};

/**
 * Auto-detect working backend IP
 */
export const autoDetectBackendIP = async (port = 5001): Promise<string | null> => {
  const suggestions = getNetworkSuggestions();
  const ipsToTest = Platform.OS === 'android' 
    ? [suggestions.emulator.android, ...suggestions.physical]
    : Platform.OS === 'ios' 
    ? [suggestions.emulator.ios, ...suggestions.physical]
    : suggestions.physical;

  console.log('[NetworkUtils] Testing IPs:', ipsToTest);

  for (const ip of ipsToTest) {
    const testUrl = `http://${ip}:${port}/health`;
    console.log('[NetworkUtils] Testing:', testUrl);
    
    const isWorking = await testConnection(testUrl, 3000);
    if (isWorking) {
      console.log('[NetworkUtils] Found working IP:', ip);
      return ip;
    }
  }

  console.warn('[NetworkUtils] No working IP found');
  return null;
};

/**
 * Test current API configuration
 */
export const testCurrentAPIConfig = async (): Promise<{
  success: boolean;
  baseURL: string;
  message: string;
  suggestions?: string[];
}> => {
  const baseURL = apiClient.defaults.baseURL || '';
  const healthUrl = baseURL.replace('/api', '/health');

  try {
    const isWorking = await testConnection(healthUrl, 5000);
    
    if (isWorking) {
      return {
        success: true,
        baseURL,
        message: 'API configuration đang hoạt động tốt',
      };
    } else {
      const workingIP = await autoDetectBackendIP();
      const suggestions = workingIP 
        ? [`Thử cập nhật IP thành: ${workingIP}`]
        : [
            'Kiểm tra backend server đang chạy',
            'Kiểm tra cùng mạng WiFi',
            'Thử restart backend server',
          ];

      return {
        success: false,
        baseURL,
        message: 'Không thể kết nối đến backend',
        suggestions,
      };
    }
  } catch (error: any) {
    return {
      success: false,
      baseURL,
      message: `Lỗi kiểm tra kết nối: ${error.message}`,
      suggestions: ['Kiểm tra kết nối mạng', 'Thử lại sau'],
    };
  }
};

/**
 * Format network error message with helpful suggestions
 * Provides context-specific error messages for different network error types
 */
export const formatNetworkError = (error: any, context = 'API call'): string => {
  const baseMessage = `Lỗi ${context}:`;

  // Log detailed error information for debugging
  console.error(`[NetworkUtils] Network error in ${context}:`, {
    code: error.code,
    message: error.message,
    errno: error.errno,
    syscall: error.syscall,
  });

  // Timeout errors
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    console.warn(`[NetworkUtils] Timeout error detected in ${context}`);
    return `${baseMessage} Kết nối hết thời gian.\n\nGợi ý:\n• Kiểm tra kết nối mạng\n• Backend server có thể đang chậm\n• Thử lại sau ít phút`;
  }

  // Network connectivity errors
  if (error.code === 'ERR_NETWORK' || error.message?.includes('Network error')) {
    console.warn(`[NetworkUtils] Network connectivity error detected in ${context}`);
    return `${baseMessage} Không thể kết nối.\n\nGợi ý:\n• Kiểm tra backend server đang chạy\n• Kiểm tra cùng mạng WiFi\n• Kiểm tra địa chỉ IP trong cấu hình\n• Thử auto-detect IP: testCurrentAPIConfig()`;
  }

  // Connection refused errors
  if (error.code === 'ECONNREFUSED') {
    console.warn(`[NetworkUtils] Connection refused error detected in ${context}`);
    return `${baseMessage} Server từ chối kết nối.\n\nGợi ý:\n• Backend server chưa khởi động\n• Port 5001 có thể bị chặn\n• Kiểm tra firewall\n• Kiểm tra NSAppTransportSecurity trên iOS`;
  }

  // Unknown errors
  console.error(`[NetworkUtils] Unknown network error in ${context}:`, error);
  return `${baseMessage} ${error.message || 'Lỗi không xác định'}`;
};
