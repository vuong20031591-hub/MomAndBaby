/**
 * Refreshable ScrollView Component
 * ScrollView với tính năng pull-to-refresh chung cho toàn app
 */

import React, { useState } from 'react';
import { RefreshControl, ScrollView, ScrollViewProps, StyleSheet } from 'react-native';

interface RefreshableScrollViewProps extends ScrollViewProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  refreshColor?: string;
  refreshTintColor?: string;
}

export const RefreshableScrollView: React.FC<RefreshableScrollViewProps> = ({
  onRefresh,
  children,
  refreshColor = '#FF5256',
  refreshTintColor = '#FF5256',
  ...scrollViewProps
}) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } catch (error) {
      console.error('[RefreshableScrollView] Error during refresh:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScrollView
      {...scrollViewProps}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[refreshColor]} // Android
          tintColor={refreshTintColor} // iOS
          progressBackgroundColor="#ffffff" // Android
        />
      }
    >
      {children}
    </ScrollView>
  );
};
