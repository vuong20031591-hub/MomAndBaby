/**
 * Community Section Component
 * Section hiển thị tin tức cộng đồng
 */

import { FontSizes, HomeColors, Spacing } from '@/constants/home';
import type { CommunityPost } from '@/types/home';
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { PostCard } from './PostCard';

interface CommunitySectionProps {
  posts: CommunityPost[];
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onMore: (postId: string) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const CommunitySection: React.FC<CommunitySectionProps> = ({
  posts,
  onLike,
  onComment,
  onShare,
  onMore,
  onRefresh,
  isRefreshing = false,
}) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLike={onLike}
            onComment={onComment}
            onShare={onShare}
            onMore={onMore}
          />
        )}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
        onRefresh={onRefresh}
        refreshing={isRefreshing}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: HomeColors.neutralN01,
  },
  title: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: HomeColors.black,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
});

