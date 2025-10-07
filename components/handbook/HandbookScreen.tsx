/**
 * Handbook Screen Component
 * Màn hình Cẩm nang chính
 */

import { CATEGORIES, DESCRIPTION_TEXT, HandbookColors, Layout, Spacing, Typography } from '@/constants/handbook';
import type { Category, HandbookScreenProps } from '@/types/handbook';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { CategoryCard } from './CategoryCard';
import { HandbookHeader } from './HandbookHeader';
import { SearchBar } from './SearchBar';

export const HandbookScreen: React.FC<HandbookScreenProps> = ({
  onNotificationPress,
}) => {
  const [searchText, setSearchText] = useState('');

  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      router.push('/notifications');
    }
  };

  const handleSearchFocus = () => {
    Alert.alert('Tìm kiếm', 'Chức năng tìm kiếm sẽ được phát triển sau');
  };

  const handleCategoryPress = (category: Category) => {
    Alert.alert(
      category.title,
      category.description || 'Nội dung sẽ được cập nhật sau',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

      {/* Header */}
      <HandbookHeader onNotificationPress={handleNotificationPress} />

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Search Bar */}
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          onFocus={handleSearchFocus}
        />

        {/* Description */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>{DESCRIPTION_TEXT}</Text>
        </View>

        {/* Categories Grid - Layout theo Figma */}
        <View style={styles.categoriesContainer}>
          {/* Row 1: Thai nhi theo tuần (left) + Thay đổi của mẹ (right) */}
          <View style={styles.row}>
            <CategoryCard
              category={CATEGORIES[0]} // Thai nhi theo tuần
              onPress={handleCategoryPress}
            />
            <CategoryCard
              category={CATEGORIES[4]} // Thay đổi của mẹ
              onPress={handleCategoryPress}
            />
          </View>

          {/* Row 2: Dinh dưỡng (left) + Khám thai (right) */}
          <View style={styles.row}>
            <CategoryCard
              category={CATEGORIES[1]} // Dinh dưỡng
              onPress={handleCategoryPress}
            />
            <CategoryCard
              category={CATEGORIES[5]} // Khám thai
              onPress={handleCategoryPress}
            />
          </View>

          {/* Row 3: Sinh nở (left) + Thai giáo (right) */}
          <View style={styles.row}>
            <CategoryCard
              category={CATEGORIES[2]} // Sinh nở
              onPress={handleCategoryPress}
            />
            <CategoryCard
              category={CATEGORIES[6]} // Thai giáo
              onPress={handleCategoryPress}
            />
          </View>

          {/* Row 4: Các vấn đề thường gặp (left only) */}
          <View style={styles.row}>
            <CategoryCard
              category={CATEGORIES[3]} // Các vấn đề thường gặp
              onPress={handleCategoryPress}
            />
            <View style={styles.emptyCard} />
          </View>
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

