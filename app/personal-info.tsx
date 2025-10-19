/**
 * Personal Info Page
 */

import { PersonalInfoScreen } from '@/components/profile/PersonalInfoScreen';
import { Stack, useFocusEffect } from 'expo-router';
import React, { useCallback, useRef } from 'react';

export default function PersonalInfoPage() {
  const screenRef = useRef<any>(null);

  useFocusEffect(
    useCallback(() => {
      // Reload data khi màn hình được focus
      if (screenRef.current?.loadUserInfo) {
        screenRef.current.loadUserInfo();
      }
    }, [])
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <PersonalInfoScreen ref={screenRef} />
    </>
  );
}

