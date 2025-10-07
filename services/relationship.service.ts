/**
 * Relationship Service
 * Family connection API endpoints
 */

import apiClient, { APIResponse, handleAPIError } from './api';

/**
 * Relationship type
 */
export interface Relationship {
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
 * Send request data
 */
export interface SendRequestData {
  recipientId: string;
}

/**
 * Get relationships response
 */
export interface GetRelationshipsResponse {
  relationships: Relationship[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Relationship Service
 */
class RelationshipService {
  /**
   * Send connection request
   */
  async sendRequest(data: SendRequestData): Promise<Relationship> {
    try {
      const response = await apiClient.post<APIResponse<Relationship>>(
        '/relationships/send-request',
        data
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Accept connection request
   */
  async acceptRequest(relationshipId: string): Promise<Relationship> {
    try {
      const response = await apiClient.put<APIResponse<Relationship>>(
        `/relationships/${relationshipId}/accept`
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Reject connection request
   */
  async rejectRequest(relationshipId: string): Promise<void> {
    try {
      await apiClient.put(`/relationships/${relationshipId}/reject`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Cancel connection request
   */
  async cancelRequest(relationshipId: string): Promise<void> {
    try {
      await apiClient.delete(`/relationships/${relationshipId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Remove connection
   */
  async removeConnection(relationshipId: string): Promise<void> {
    try {
      await apiClient.delete(`/relationships/${relationshipId}`);
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get my connections
   */
  async getMyConnections(page = 1, limit = 20): Promise<GetRelationshipsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetRelationshipsResponse>>(
        '/relationships/my-connections',
        {
          params: { page, limit },
        }
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get pending requests (received)
   */
  async getPendingRequests(page = 1, limit = 20): Promise<GetRelationshipsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetRelationshipsResponse>>(
        '/relationships/pending-requests',
        {
          params: { page, limit },
        }
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Get sent requests
   */
  async getSentRequests(page = 1, limit = 20): Promise<GetRelationshipsResponse> {
    try {
      const response = await apiClient.get<APIResponse<GetRelationshipsResponse>>(
        '/relationships/sent-requests',
        {
          params: { page, limit },
        }
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }

  /**
   * Check relationship status with user
   */
  async checkRelationship(userId: string): Promise<Relationship | null> {
    try {
      const response = await apiClient.get<APIResponse<Relationship | null>>(
        `/relationships/check/${userId}`
      );
      return response.data.data!;
    } catch (error) {
      throw new Error(handleAPIError(error));
    }
  }
}

export default new RelationshipService();

