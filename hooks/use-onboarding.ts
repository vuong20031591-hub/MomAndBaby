/**
 * useOnboarding Hook
 * Hook để quản lý trạng thái onboarding
 */

import { useEffect, useState } from 'react';
import { hasCompletedOnboarding } from '@/utils/onboarding-storage';

export function useOnboarding() {
  const [isLoading, setIsLoading] = useState(true);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(false);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const hasCompleted = await hasCompletedOnboarding();
      setShouldShowOnboarding(!hasCompleted);
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setShouldShowOnboarding(true); // Default to showing onboarding on error
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    shouldShowOnboarding,
  };
}

