/**
 * Onboarding Types
 * Định nghĩa các types cho màn hình onboarding
 */

export interface OnboardingSlideData {
  id: string;
  title: string;
  description: string;
  backgroundColor: string;
}

export interface OnboardingState {
  hasCompletedOnboarding: boolean;
  lastViewedSlide?: number;
}

