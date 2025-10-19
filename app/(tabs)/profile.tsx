/**
 * Profile Tab Screen
 * Màn hình Profile với menu settings
 */

import { ProfileScreen } from '@/components/profile';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useRef } from 'react';

export default function ProfileTab() {
  const screenRef = useRef<any>(null);

  useFocusEffect(
    useCallback(() => {
      // Reload data khi tab được focus
      if (screenRef.current?.loadUserInfo) {
        screenRef.current.loadUserInfo();
      }
    }, [])
  );

  return <ProfileScreen ref={screenRef} />;
}

