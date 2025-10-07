/**
 * OTP Screen Types
 * TypeScript interfaces and types for OTP verification
 */

/**
 * OTP input state
 */
export interface OTPState {
  otp: string[];
  activeIndex: number;
  isComplete: boolean;
  isResending: boolean;
  countdown: number;
}

/**
 * Props for OTP screen
 */
export interface OTPScreenProps {
  phoneNumber?: string;
}

