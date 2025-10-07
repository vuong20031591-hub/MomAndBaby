/**
 * Category Card Component
 * Thẻ danh mục cho trang Cẩm nang
 */

import { HandbookColors, Layout, Spacing, Typography } from '@/constants/handbook';
import type { Category } from '@/types/handbook';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CategoryCardProps {
  category: Category;
  onPress?: (category: Category) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(category)}
      activeOpacity={0.8}
    >
      <ImageBackground
        source={category.image}
        style={styles.imageBackground}
        imageStyle={styles.image}
      >
        {/* Gradient Overlay - Cân bằng độ đậm */}
        <LinearGradient
          colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.7)']}
          locations={[0.3, 0.8]}
          style={styles.overlay}
        />

        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{category.title}</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: Layout.categoryCardWidth,
    height: Layout.categoryCardHeight,
    borderRadius: Layout.categoryCardBorderRadius,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  imageBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  image: {
    borderRadius: Layout.categoryCardBorderRadius,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  titleContainer: {
    padding: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...Typography.subtitle04,
    color: HandbookColors.white,
    textAlign: 'center',
  },
});

