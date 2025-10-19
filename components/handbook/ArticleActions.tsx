/**
 * Article Actions Component
 * Các nút hành động cho bài viết cẩm nang: Like, Comment, Share
 */

import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// Colors for Handbook (similar to Home colors)
const Colors = {
  primary: '#FF6B9D',
  white: '#FFFFFF',
  neutralMain: '#666666',
  neutralN08: '#1A1A1A',
  neutralN02: '#E5E5E5',
};

const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
};

const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
};

interface ArticleActionsProps {
  likes: number;
  comments: number;
  shares?: number;
  isLiked: boolean;
  onLikePress: () => void;
  onCommentPress: () => void;
  onSharePress: () => void;
}

export const ArticleActions: React.FC<ArticleActionsProps> = ({
  likes,
  comments,
  shares = 0,
  isLiked,
  onLikePress,
  onCommentPress,
  onSharePress,
}) => {
  return (
    <View style={styles.container}>
      {/* Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>{likes} lượt tương tác</Text>
        <Text style={styles.statsText}>{comments} bình luận</Text>
        {shares > 0 && <Text style={styles.statsText}>{shares} chia sẻ</Text>}
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        {/* Like Button */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onLikePress}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={20}
            color={isLiked ? Colors.primary : Colors.neutralMain}
          />
          <Text
            style={[
              styles.actionText,
              isLiked && styles.actionTextActive,
            ]}
          >
            Yêu thích
          </Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Comment Button */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onCommentPress}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="message-text-outline"
            size={20}
            color={Colors.neutralMain}
          />
          <Text style={styles.actionText}>Bình luận</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Share Button */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onSharePress}
          activeOpacity={0.7}
        >
          <Ionicons
            name="share-social-outline"
            size={20}
            color={Colors.neutralMain}
          />
          <Text style={styles.actionText}>Chia sẻ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingVertical: Spacing.md,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutralN02,
  },
  statsText: {
    fontSize: FontSizes.xs,
    color: Colors.neutralMain,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  actionText: {
    fontSize: FontSizes.sm,
    color: Colors.neutralMain,
    fontWeight: '500',
  },
  actionTextActive: {
    color: Colors.primary,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.neutralN02,
  },
});

