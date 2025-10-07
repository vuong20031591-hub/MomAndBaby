/**
 * Services Index
 * Export all services
 */

export { default as apiClient, clearTokens, getAccessToken, handleAPIError, saveTokens } from './api';
export { default as authService } from './auth.service';
export { default as familyService } from './family.service';
export { default as postService } from './post.service';
export { default as relationshipService } from './relationship.service';
export { default as userService } from './user.service';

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
    MotherAccount
} from './family.service';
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

