/**
 * Comment Actions Component
 * Like, Reply buttons for comments
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';

interface CommentActionsProps {
  likesCount: number;
  repliesCount: number;
  isLiked: boolean;
  isEdited: boolean;
  timeAgo: string;
  onLike: () => void;
  onReply: () => void;
  onViewLikes?: () => void;
  onViewReplies?: () => void;
}

export const CommentActions: React.FC<CommentActionsProps> = ({
  likesCount,
  repliesCount,
  isLiked,
  isEdited,
  timeAgo,
  onLike,
  onReply,
  onViewLikes,
  onViewReplies,
}) => {
  return (
    <View style={styles.container}>
      {/* Like Button */}
      <TouchableOpacity onPress={onLike} style={styles.actionButton}>
        <Text style={[styles.actionText, isLiked && styles.actionTextActive]}>
          {isLiked ? '❤️' : '🤍'} Thích
        </Text>
      </TouchableOpacity>

      {/* Reply Button */}
      <TouchableOpacity onPress={onReply} style={styles.actionButton}>
        <Text style={styles.actionText}>💬 Phản hồi</Text>
      </TouchableOpacity>

      {/* Likes Count */}
      {likesCount > 0 && (
        <TouchableOpacity onPress={onViewLikes} style={styles.actionButton}>
          <Text style={styles.countText}>{likesCount} lượt thích</Text>
        </TouchableOpacity>
      )}

      {/* Replies Count */}
      {repliesCount > 0 && (
        <TouchableOpacity onPress={onViewReplies} style={styles.actionButton}>
          <Text style={styles.countText}>{repliesCount} phản hồi</Text>
        </TouchableOpacity>
      )}

      {/* Time */}
      <Text style={styles.timeText}>{timeAgo}</Text>

      {/* Edited Badge */}
      {isEdited && <Text style={styles.editedBadge}>Đã chỉnh sửa</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  actionButton: {
    paddingVertical: 2,
  },
  actionText: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralMain,
    fontWeight: '600',
  },
  actionTextActive: {
    color: HomeColors.primary,
  },
  countText: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralN03,
  },
  timeText: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralN03,
    marginLeft: 'auto',
  },
  editedBadge: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralN03,
    fontStyle: 'italic',
  },
});
