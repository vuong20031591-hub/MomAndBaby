/**
 * Signup Screen Types
 * Các kiểu dữ liệu cho màn hình đăng ký
 */

export interface SignupFormData {
  phoneNumber: string;
  fullName: string;
  password: string;
  confirmPassword: string;
}

export interface SignupFormErrors {
  phoneNumber?: string;
  fullName?: string;
  password?: string;
  confirmPassword?: string;
}

