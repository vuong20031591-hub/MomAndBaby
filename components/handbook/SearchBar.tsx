/**
 * Search Bar Component
 * Thanh tìm kiếm cho trang Cẩm nang
 */

import { HandbookColors, Layout, Spacing, Typography } from '@/constants/handbook';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SearchBarProps {
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Mẹ bầu tìm gì hôm nay?',
}) => {
  const handlePress = () => {
    router.push('/handbook-search');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.searchBox} onPress={handlePress} activeOpacity={0.7}>
        <Ionicons
          name="search-outline"
          size={20}
          color={HandbookColors.neutralMain}
          style={styles.icon}
        />
        <Text style={styles.placeholder}>{placeholder}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HandbookColors.neutralN01,
    borderRadius: 4,
    height: Layout.searchBarHeight,
    paddingHorizontal: Spacing.sm,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  placeholder: {
    flex: 1,
    ...Typography.body04,
    color: HandbookColors.neutralMain,
  },
});

