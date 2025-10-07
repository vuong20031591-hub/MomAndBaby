/**
 * Post Actions Component
 * Các nút hành động: Like, Comment, Share
 */

import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { HomeColors, Spacing, FontSizes } from '@/constants/home';

interface PostActionsProps {
  likes: number;
  comments: number;
  isLiked: boolean;
  onLikePress: () => void;
  onCommentPress: () => void;
  onSharePress: () => void;
}

export const PostActions: React.FC<PostActionsProps> = ({
  likes,
  comments,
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
            color={isLiked ? HomeColors.primary : HomeColors.neutralMain}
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
            color={HomeColors.neutralMain}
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
            color={HomeColors.neutralMain}
          />
          <Text style={styles.actionText}>Chia sẻ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: HomeColors.neutralN01,
  },
  statsText: {
    fontSize: FontSizes.bodyMedium,
    color: HomeColors.neutralMain,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
  },
  actionText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
    fontWeight: '400',
  },
  actionTextActive: {
    color: HomeColors.primary,
    fontWeight: '700',
  },
  divider: {
    width: 1.5,
    height: 28,
    backgroundColor: HomeColors.neutralN02,
  },
});

