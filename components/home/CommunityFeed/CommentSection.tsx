/**
 * Comment Section Component
 * Hiển thị danh sách comments
 */

import { BorderRadius, FontSizes, HomeColors, Spacing } from '@/constants/home';
import type { PostComment } from '@/types/home';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface CommentSectionProps {
  comments: PostComment[];
}

export const CommentSection: React.FC<CommentSectionProps> = ({ comments }) => {
  if (!comments || comments.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {comments.map((comment) => (
        <View key={comment.id} style={styles.commentItem}>
          <View style={styles.commentHeader}>
            <View style={styles.avatarContainer}>
              <Image
                source={comment.author.avatar}
                style={styles.avatar}
                contentFit="cover"
              />
              <View style={styles.onlineIndicator} />
            </View>

            <View style={styles.commentContent}>
              <View style={styles.commentBubble}>
                <Text style={styles.authorName}>{comment.author.name}</Text>
                <Text style={styles.commentText}>{comment.content}</Text>

                {/* Like Badge */}
                {comment.likes > 0 && (
                  <View style={styles.likeBadge}>
                    <Text style={styles.likeBadgeText}>{comment.likes}</Text>
                    <Ionicons
                      name="heart"
                      size={12}
                      color={HomeColors.primary}
                    />
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Comment Actions */}
          <View style={styles.commentActions}>
            <Text style={styles.actionText}>Thích</Text>
            <Text style={styles.actionText}>Phản hồi</Text>
            <Text style={styles.timestamp}>{comment.timestamp}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  commentItem: {
    gap: Spacing.xs,
  },
  commentHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: HomeColors.neutralN01,
  },
  onlineIndicator: {
    position: 'absolute',
    left: 34, // x: 34 from Figma
    top: 36, // y: 36 from Figma
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00C48C', // Semantic/Green/Main
    borderWidth: 2,
    borderColor: HomeColors.white,
  },
  commentContent: {
    flex: 1,
  },
  commentBubble: {
    backgroundColor: HomeColors.neutralN01,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    position: 'relative',
  },
  authorName: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    marginBottom: 4,
    lineHeight: FontSizes.body * 1.3,
  },
  commentText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    lineHeight: FontSizes.body * 1.4,
  },
  likeBadge: {
    position: 'absolute',
    bottom: -8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: HomeColors.primaryP02,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: HomeColors.white,
  },
  likeBadgeText: {
    fontSize: FontSizes.caption,
    color: HomeColors.primary,
    fontWeight: '400',
  },
  commentActions: {
    flexDirection: 'row',
    gap: Spacing.xl,
    paddingLeft: 60,
  },
  actionText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
    fontWeight: '400',
  },
  timestamp: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralN03,
    fontWeight: '400',
  },
});

