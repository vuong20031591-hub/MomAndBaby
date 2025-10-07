/**
 * Reset Onboarding Script
 * Script để reset onboarding state cho testing
 * 
 * Usage:
 * 1. Import vào dev menu hoặc debug screen
 * 2. Call resetOnboarding()
 * 3. Reload app
 */

import { resetOnboardingState } from '@/utils/onboarding-storage';

export async function resetOnboarding() {
  try {
    await resetOnboardingState();
    console.log('✅ Onboarding state has been reset successfully!');
    console.log('🔄 Please reload the app to see onboarding again.');
    return true;
  } catch (error) {
    console.error('❌ Error resetting onboarding:', error);
    return false;
  }
}

// For direct execution in debugger
if (__DEV__) {
  // @ts-ignore
  global.resetOnboarding = resetOnboarding;
  console.log('💡 You can call resetOnboarding() in the debugger console');
}

