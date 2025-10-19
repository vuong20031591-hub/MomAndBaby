/**
 * Services Index
 * Export all services
 */

export { default as apiClient, clearTokens, getAccessToken, handleAPIError, saveTokens, API_BASE_URL } from './api';
export { default as authService } from './auth.service';
export { default as chatService } from './chat.service';
export { default as familyService } from './family.service';
export { default as motherService } from './mother.service';
export { default as notificationService } from './notification.service';
export { default as postService } from './post.service';
export { default as relationshipService } from './relationship.service';
export { default as userService } from './user.service';

// Export device and network utilities
export { isPhysicalDevice } from './device-utils';
export { autoDetectBackendIP, formatNetworkError, getNetworkSuggestions, testConnection, testCurrentAPIConfig } from './network-utils';

// Export types
export type { APIErrorResponse, APIResponse } from './api';
export type {
    LoginRequest,
    LoginResponse, RegisterRequest,
    RegisterResponse, SendOTPRequest,
    SendOTPResponse,
    VerifyOTPRequest,
    VerifyOTPResponse
} from './auth.service';
export type {
    ConnectionRequest,
    FamilyRelationship,
    MotherAccount
} from './family.service';
export type {
    MotherProfile,
    PregnancyInfo,
    PregnancyStats,
    UpdatePregnancyInfoRequest
} from './mother.service';
export type {
    GetNotificationsResponse,
    NotificationData,
    NotificationUser
} from './notification.service';
export type {
    Comment,
    CreatePostRequest, GetCommentsResponse, GetPostsRequest,
    GetPostsResponse, Post
} from './post.service';
export type {
    GetRelationshipsResponse, Relationship,
    SendRequestData
} from './relationship.service';
export type {
    SearchUsersRequest,
    SearchUsersResponse, User
} from './user.service';

