// API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Auth Types
export interface LoginRequest {
  phone: string;
  password: string;
  expectedRole?: 'pregnant' | 'family';
}

export interface LoginResponse {
  user: {
    id: string;
    phone: string;
    name: string;
    role: 'pregnant' | 'family';
    avatar?: string;
  };
  accessToken: string;
  refreshToken: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// Query Parameters
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface UserQueryParams extends PaginationParams {
  role?: 'pregnant' | 'family';
  isActive?: boolean;
  search?: string;
}

export interface PostQueryParams extends PaginationParams {
  category?: string;
  userId?: string;
  visibility?: 'public' | 'family' | 'private';
}

export interface ReportQueryParams extends PaginationParams {
  status?: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  reason?: string;
}
