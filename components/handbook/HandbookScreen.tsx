/**
 * Handbook Screen Component
 * Màn hình Cẩm nang chính
 */

import { CATEGORY_IMAGES, DESCRIPTION_TEXT, HandbookColors, Layout, Spacing, Typography } from '@/constants/handbook';
import { notificationService, API_BASE_URL } from '@/services';
import handbookService, { HandbookCategory } from '@/services/handbook.service';
import type { Category, HandbookScreenProps } from '@/types/handbook';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { CategoryCard } from './CategoryCard';
import { HandbookHeader } from './HandbookHeader';
import { SearchBar } from './SearchBar';

export const HandbookScreen: React.FC<HandbookScreenProps> = ({
  onNotificationPress,
}) => {
  const [categories, setCategories] = useState<HandbookCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  // Load categories from API
  useEffect(() => {
    loadCategories();
  }, []);

  // Fetch unread notification count
  const fetchUnreadNotificationCount = useCallback(async () => {
    try {
      const response = await notificationService.getNotifications({
        page: 1,
        limit: 1,
      });
      setUnreadNotificationCount(response.unreadCount);
    } catch (error: any) {
      console.error('[HandbookScreen] Error loading notification count:', error);
    }
  }, []);

  // Load notifications on mount
  useEffect(() => {
    fetchUnreadNotificationCount();
  }, [fetchUnreadNotificationCount]);

  // Poll for new notifications every 10 seconds
  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchUnreadNotificationCount();
    }, 10000); // 10 seconds

    return () => clearInterval(pollInterval);
  }, [fetchUnreadNotificationCount]);

  // Reload notifications when screen gains focus
  useFocusEffect(
    useCallback(() => {
      fetchUnreadNotificationCount();
    }, [fetchUnreadNotificationCount])
  );

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await handbookService.getCategories();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải danh mục');
      Alert.alert('Lỗi', 'Không thể tải danh mục. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCategories();
    await fetchUnreadNotificationCount();
    setRefreshing(false);
  };

  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      router.push('/notifications');
    }
  };

  const handleCategoryPress = (category: Category) => {
    router.push(`/handbook-category/${category.id}` as any);
  };

  // Convert API category to local Category type
  const convertCategory = (apiCategory: HandbookCategory): Category => {
    // Replace localhost with actual backend URL for mobile
    let imageUri = apiCategory.image;
    if (imageUri && imageUri.includes('localhost')) {
      imageUri = imageUri.replace('http://localhost:5001', API_BASE_URL);
    }
    
    return {
      id: apiCategory.categoryId,
      title: apiCategory.title,
      description: apiCategory.description,
      image: imageUri ? { uri: imageUri } : CATEGORY_IMAGES[apiCategory.categoryId] || CATEGORY_IMAGES['1'],
      articlesCount: apiCategory.articlesCount,
    };
  };

  // Render loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
        <HandbookHeader onNotificationPress={handleNotificationPress} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={HandbookColors.primary} />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </View>
    );
  }

  // Render error state
  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
        <HandbookHeader onNotificationPress={handleNotificationPress} />
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  // Sort categories by order
  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

      {/* Header */}
      <HandbookHeader
        onNotificationPress={handleNotificationPress}
        notificationCount={unreadNotificationCount}
      />

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[HandbookColors.primary]}
            tintColor={HandbookColors.primary}
          />
        }
      >
        {/* Search Bar */}
        <SearchBar />

        {/* Description */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>{DESCRIPTION_TEXT}</Text>
        </View>

        {/* Categories Grid - Dynamic layout */}
        <View style={styles.categoriesContainer}>
          {sortedCategories.map((category, index) => {
            // Render in pairs (2 per row)
            if (index % 2 === 0) {
              const nextCategory = sortedCategories[index + 1];
              return (
                <View key={category._id} style={styles.row}>
                  <CategoryCard
                    category={convertCategory(category)}
                    onPress={handleCategoryPress}
                  />
                  {nextCategory ? (
                    <CategoryCard
                      category={convertCategory(nextCategory)}
                      onPress={handleCategoryPress}
                    />
                  ) : (
                    <View style={styles.emptyCard} />
                  )}
                </View>
              );
            }
            return null;
          })}
        </View>

        {/* Bottom Spacing for Tab Bar */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HandbookColors.white,
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  loadingText: {
    ...Typography.body02,
    color: HandbookColors.neutralMain,
    marginTop: Spacing.md,
  },
  errorText: {
    ...Typography.body02,
    color: HandbookColors.error,
    textAlign: 'center',
  },
  descriptionContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.body03,
    color: HandbookColors.neutralMain,
    textAlign: 'left',
  },
  categoriesContainer: {
    paddingHorizontal: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  emptyCard: {
    width: Layout.categoryCardWidth,
  },
  bottomSpacing: {
    height: 100,
  },
});

