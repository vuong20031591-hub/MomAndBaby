/**
 * Comment Item Component
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';
import type { Comment } from '@/services/post.service';
import { authService } from '@/services';

interface CommentItemProps {
  comment: Comment;
  onDelete: (commentId: string) => void;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment, onDelete }) => {
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

  React.useEffect(() => {
    authService.getCurrentUser().then(user => setCurrentUserId(user.id)).catch(() => {});
  }, []);

  const formatTime = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} ngày`;
  };

  const isOwn = currentUserId === comment.author._id;

  return (
    <View style={styles.container}>
      <Image
        source={
          comment.author.avatar
            ? { uri: comment.author.avatar }
            : require('@/assets/images/avatar-default/avatar-default.png')
        }
        style={styles.avatar}
        contentFit="cover"
      />

      <View style={styles.content}>
        <View style={styles.bubble}>
          <Text style={styles.name}>{comment.author.fullName}</Text>
          <Text style={styles.text}>{comment.content}</Text>
        </View>

        <View style={styles.actions}>
          <Text style={styles.time}>{formatTime(comment.createdAt)}</Text>
          {isOwn && (
            <TouchableOpacity onPress={() => onDelete(comment._id)}>
              <Text style={styles.delete}>Xóa</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HomeColors.neutralN01,
  },
  content: {
    flex: 1,
  },
  bubble: {
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 16,
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    marginBottom: 4,
  },
  text: {
    fontSize: 14,
    color: HomeColors.neutralN08,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 16,
  },
  time: {
    fontSize: 12,
    color: HomeColors.neutralMain,
  },
  delete: {
    fontSize: 12,
    color: HomeColors.redMain,
    fontWeight: '600',
  },
});
