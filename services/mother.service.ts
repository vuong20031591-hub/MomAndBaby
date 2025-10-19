/**
 * Mother Service
 * API endpoints cho thông tin mẹ bầu và thai kỳ
 */

import apiClient, { APIResponse, handleAPIError } from './api';

/**
 * Pregnancy Info
 */
export interface PregnancyInfo {
  dueDate: string;
  conceptionDate?: string;
  currentWeek: number;
  daysRemaining: number;
  lastUpdated: string;
}

/**
 * Pregnancy Stats
 */
export interface PregnancyStats {
  pregnancyInfo: PregnancyInfo;
  stats: {
    currentWeek: number;
    daysRemaining: number;
    trimester: number;
    percentComplete: number;
  };
}

/**
 * Update Pregnancy Info Request
 */
export interface UpdatePregnancyInfoRequest {
  dueDate: string;
  conceptionDate?: string;
}

/**
 * Mother Profile
 */
export interface MotherProfile {
  _id: string;
  phone: string;
  fullName: string;
  role: 'pregnant' | 'family';
  isVerified: boolean;
  avatar?: string;
  bio?: string;
  pregnancyInfo?: PregnancyInfo;
  createdAt: string;
  updatedAt: string;
}

/**
 * Mother Service
 */
class MotherService {
  /**
   * Get pregnancy stats
   * GET /api/mother/pregnancy-stats
   * @returns PregnancyStats or null if not set yet
   */
  async getPregnancyStats(): Promise<PregnancyStats | null> {
    try {
      const response = await apiClient.get<APIResponse<PregnancyStats | null>>('/mother/pregnancy-stats');
      return response.data.data ?? null;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Update pregnancy info
   * POST /api/mother/pregnancy-info
   */
  async updatePregnancyInfo(data: UpdatePregnancyInfoRequest): Promise<{ pregnancyInfo: PregnancyInfo }> {
    try {
      const response = await apiClient.post<APIResponse<{ pregnancyInfo: PregnancyInfo }>>(
        '/mother/pregnancy-info',
        data
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get mother profile
   * GET /api/mother/profile
   */
  async getProfile(): Promise<MotherProfile> {
    try {
      const response = await apiClient.get<APIResponse<MotherProfile>>('/mother/profile');
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Update mother profile
   * PUT /api/mother/profile
   */
  async updateProfile(data: Partial<MotherProfile>): Promise<MotherProfile> {
    try {
      const response = await apiClient.put<APIResponse<MotherProfile>>('/mother/profile', data);
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new MotherService();

