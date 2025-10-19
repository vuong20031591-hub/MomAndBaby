/**
 * Network Utils Tests
 * Test network connectivity, IP detection, and error formatting
 */

/// <reference types="jest" />

import { isPhysicalDevice } from '@/services/device-utils';
import {
  autoDetectBackendIP,
  formatNetworkError,
  getNetworkSuggestions,
  testConnection,
  testCurrentAPIConfig,
} from '@/services/network-utils';

describe('Network Utils', () => {
  describe('isPhysicalDevice', () => {
    it('should return a boolean', () => {
      const result = isPhysicalDevice();
      expect(typeof result).toBe('boolean');
    });

    it('should log device type detection', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      isPhysicalDevice();
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('getNetworkSuggestions', () => {
    it('should return network suggestions object', () => {
      const suggestions = getNetworkSuggestions();
      expect(suggestions).toHaveProperty('physical');
      expect(suggestions).toHaveProperty('emulator');
    });

    it('should have physical IP addresses', () => {
      const suggestions = getNetworkSuggestions();
      expect(Array.isArray(suggestions.physical)).toBe(true);
      expect(suggestions.physical.length).toBeGreaterThan(0);
    });

    it('should have emulator configurations', () => {
      const suggestions = getNetworkSuggestions();
      expect(suggestions.emulator).toHaveProperty('android');
      expect(suggestions.emulator).toHaveProperty('ios');
    });
  });

  describe('formatNetworkError', () => {
    it('should format timeout errors', () => {
      const error = { code: 'ECONNABORTED', message: 'timeout' };
      const result = formatNetworkError(error, 'Test');
      expect(result).toContain('Kết nối hết thời gian');
      expect(result).toContain('Gợi ý');
    });

    it('should format network errors', () => {
      const error = { code: 'ERR_NETWORK', message: 'Network error' };
      const result = formatNetworkError(error, 'Test');
      expect(result).toContain('Không thể kết nối');
      expect(result).toContain('backend server');
    });

    it('should format connection refused errors', () => {
      const error = { code: 'ECONNREFUSED', message: 'Connection refused' };
      const result = formatNetworkError(error, 'Test');
      expect(result).toContain('Server từ chối kết nối');
      expect(result).toContain('khởi động');
    });

    it('should include context in error message', () => {
      const error = { code: 'ERR_NETWORK', message: 'Network error' };
      const result = formatNetworkError(error, 'Social Login');
      expect(result).toContain('Social Login');
    });

    it('should log error details', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = { code: 'ERR_NETWORK', message: 'Network error' };
      formatNetworkError(error, 'Test');
      expect(errorSpy).toHaveBeenCalled();
      errorSpy.mockRestore();
    });
  });

  describe('testConnection', () => {
    it('should log connection test details', async () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Mock fetch to fail
      global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
      
      await testConnection('http://localhost:5001/health', 5000);
      
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('[NetworkUtils] Testing connection to')
      );
      
      logSpy.mockRestore();
    });

    it('should handle connection timeout', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      global.fetch = jest.fn().mockRejectedValue(new Error('timeout'));
      
      const result = await testConnection('http://localhost:5001/health', 1000);
      
      expect(result).toBe(false);
      expect(warnSpy).toHaveBeenCalled();
      
      warnSpy.mockRestore();
    });
  });

  describe('testCurrentAPIConfig', () => {
    it('should return config object with required properties', async () => {
      const result = await testCurrentAPIConfig();
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('baseURL');
      expect(result).toHaveProperty('message');
    });

    it('should have suggestions when connection fails', async () => {
      const result = await testCurrentAPIConfig();
      if (!result.success) {
        expect(result).toHaveProperty('suggestions');
      }
    });
  });

  describe('autoDetectBackendIP', () => {
    it('should return null or string', async () => {
      const result = await autoDetectBackendIP();
      expect(result === null || typeof result === 'string').toBe(true);
    });

    it('should log testing IPs', async () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation();
      
      global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
      
      await autoDetectBackendIP();
      
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('[NetworkUtils] Testing IPs')
      );
      
      logSpy.mockRestore();
    });
  });
});

