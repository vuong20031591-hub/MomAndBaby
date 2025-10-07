/**
 * Post Content Component
 * Nội dung bài viết với text và hình ảnh
 */

import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';
import { HomeColors, CommunityFeed, Spacing, FontSizes } from '@/constants/home';

interface PostContentProps {
  content: string;
  image?: any;
}

export const PostContent: React.FC<PostContentProps> = ({ content, image }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.content} numberOfLines={4}>
        {content}
      </Text>
      {image && (
        <Image
          source={image}
          style={styles.image}
          contentFit="cover"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },
  content: {
    fontSize: FontSizes.bodyMedium,
    color: HomeColors.black,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  image: {
    width: '100%',
    height: CommunityFeed.postImageHeight,
    borderRadius: 0,
    backgroundColor: HomeColors.neutralN01,
  },
});

