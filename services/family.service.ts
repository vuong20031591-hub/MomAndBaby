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
      return response.data.data!.mother;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Send connection request to mother
   */
  async sendRequest(motherId: string): Promise<ConnectionRequest> {
    try {
      const response = await apiClient.post<APIResponse<ConnectionRequest>>(
        '/family/send-request',
        { motherId }
      );
      return response.data.data!;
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
  async respondRequest(requestId: string, status: 'accepted' | 'rejected'): Promise<void> {
    try {
      await apiClient.post('/family/respond-request', {
        requestId,
        status,
      });
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get my relationships
   */
  async getRelationships(): Promise<ConnectionRequest[]> {
    try {
      const response = await apiClient.get<APIResponse<{ relationships: ConnectionRequest[] }>>(
        '/family/relationships'
      );
      return response.data.data!.relationships;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new FamilyService();

