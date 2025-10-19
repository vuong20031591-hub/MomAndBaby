/**
 * Family Service
 * Family connection API endpoints
 */

import apiClient, { APIResponse, handleAPIError } from './api';

/**
 * Mother account type
 */
export interface MotherAccount {
  id: string;
  name: string;
  avatar?: string;
  phone: string;
}

/**
 * Connection request type
 */
export interface ConnectionRequest {
  _id: string;
  requester: {
    _id: string;
    fullName: string;
    avatar?: string;
    role: string;
  };
  recipient: {
    _id: string;
    fullName: string;
    avatar?: string;
    role: string;
  };
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

/**
 * Family relationship with pregnancy info
 */
export interface FamilyRelationship {
  _id: string;
  motherId?: {
    _id: string;
    name: string;
    avatar?: string;
    phone: string;
    pregnancyInfo?: {
      dueDate: string;
      conceptionDate?: string;
      currentWeek: number;
      daysRemaining: number;
      lastUpdated: string;
    };
  };
  familyId?: {
    _id: string;
    name: string;
    avatar?: string;
    phone: string;
  };
  relationType: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Family Service
 */
class FamilyService {
  /**
   * Search mother by phone number
   */
  async searchMother(phone: string): Promise<MotherAccount> {
    try {
      const response = await apiClient.post<APIResponse<{ mother: MotherAccount }>>(
        '/family/search-mother',
        { phone }
      );

      // Check if response has data
      if (!response.data || !response.data.data || !response.data.data.mother) {
        throw new Error('Không tìm thấy mẹ bầu với số điện thoại này');
      }

      return response.data.data.mother;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Send connection request to mother
   */
  async sendRequest(motherId: string, relationType: 'husband' | 'parent' | 'sibling' | 'other' = 'other'): Promise<ConnectionRequest> {
    try {
      const response = await apiClient.post<APIResponse<{ relationship: ConnectionRequest }>>(
        '/family/send-request',
        { motherId, relationType }
      );
      return response.data.data!.relationship;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get request status
   */
  async getRequestStatus(requestId: string): Promise<ConnectionRequest> {
    try {
      const response = await apiClient.get<APIResponse<ConnectionRequest>>(
        `/family/request-status/${requestId}`
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Respond to connection request (accept/reject)
   */
  async respondRequest(relationshipId: string, status: 'accepted' | 'rejected'): Promise<void> {
    try {
      await apiClient.post('/family/respond-request', {
        relationshipId,
        status,
      });
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get my relationships
   * For pregnant: returns family members
   * For family: returns mothers with pregnancy info
   */
  async getRelationships(): Promise<FamilyRelationship[]> {
    try {
      const response = await apiClient.get<APIResponse<{ relationships: FamilyRelationship[]; count: number }>>(
        '/family/relationships'
      );
      return response.data.data!.relationships;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new FamilyService();

