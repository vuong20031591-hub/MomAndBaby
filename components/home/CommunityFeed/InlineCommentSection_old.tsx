/**
 * Inline Comment Section Component
 * Hiển thị comments ngay dưới post như Facebook
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';
import PostService from '@/services/post.service';
import type { Comment } from '@/services/post.service';
import { authService } from '@/services';

interface InlineCommentSectionProps {
  postId: string;
}

export const InlineCommentSection: React.FC<InlineCommentSectionProps> = ({ postId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);

  useEffect(() => {
    loadComments();
    loadCurrentUser();
  }, [postId]);

  const loadCurrentUser = async () => {
    try {
      const user = await authService.getCurrentUser();
      setCurrentUserId(user.id);
      setUserAvatar(user.avatar);
    } catch (error) {
      console.error('[InlineComment] Failed to load user:', error);
    }
  };

  const loadComments = async () => {
    try {
      setIsLoading(true);
      const response = await PostService.getComments(postId, 1, 10);
      console.log('[InlineComment] API Response:', JSON.stringify(response, null, 2));
      console.log('[InlineComment] Comments count:', response.comments.length);
      if (response.comments.length > 0) {
        console.log('[InlineComment] First comment:', JSON.stringify(response.comments[0], null, 2));
      }
      setComments(response.comments);
    } catch (error: any) {
      console.error('[InlineComment] Load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!newComment.trim()) return;

    try {
      setIsSubmitting(true);
      const comment = await PostService.addComment(postId, newComment.trim());
      console.log('[InlineComment] Add comment response:', JSON.stringify(comment, null, 2));
      setComments([comment, ...comments]);
      setNewComment('');
    } catch (error: any) {
      console.error('[InlineComment] Submit error:', error);
      Alert.alert('Lỗi', 'Không thể gửi bình luận');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await PostService.deleteComment(commentId);
      setComments(comments.filter(c => c._id !== commentId));
      Alert.alert('Thành công', 'Đã xóa bình luận');
    } catch (error) {
      console.error('[InlineComment] Delete error:', error);
      Alert.alert('Lỗi', 'Không thể xóa bình luận');
    }
  };

  const formatTime = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ`;
    return `${Math.floor(diffHours / 24)} ngày`;
  };

  const renderComment = ({ item }: { item: Comment }) => {
    if (!item || !item.author) return null;
    
    const isOwn = currentUserId === item.author._id;

    return (
      <View style={styles.commentItem}>
        <Image
          source={
            item.author.avatar
              ? { uri: item.author.avatar }
              : require('@/assets/images/avatar-default/avatar-default.png')
          }
          style={styles.commentAvatar}
          contentFit="cover"
        />

        <View style={styles.commentContent}>
          <View style={styles.commentBubble}>
            <Text style={styles.commentAuthor}>{item.author.fullName}</Text>
            <Text style={styles.commentText}>{item.content}</Text>
          </View>

          <View style={styles.commentActions}>
            <Text style={styles.commentTime}>{formatTime(item.createdAt)}</Text>
            {isOwn && (
              <TouchableOpacity onPress={() => handleDelete(item._id)}>
                <Text style={styles.deleteText}>Xóa</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Comment Input */}
      <View style={styles.inputContainer}>
        <Image
          source={
            userAvatar
              ? { uri: userAvatar }
              : require('@/assets/images/avatar-default/avatar-default.png')
          }
          style={styles.userAvatar}
          contentFit="cover"
        />

        <View style={styles.inputWrapper}>
          <TextInput
            value={newComment}
            onChangeText={setNewComment}
            placeholder="Viết bình luận..."
            placeholderTextColor={HomeColors.neutralMain}
            style={styles.input}
            multiline
            maxLength={1000}
            editable={!isSubmitting}
          />
          {newComment.trim().length > 0 && (
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={styles.sendButton}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={HomeColors.primary} />
              ) : (
                <Ionicons name="send" size={20} color={HomeColors.primary} />
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Comments List */}
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={HomeColors.primary} />
        </View>
      ) : comments.length > 0 ? (
        <FlatList
          data={comments}
          keyExtractor={(item, index) => item?._id || `comment-${index}`}
          renderItem={renderComment}
          scrollEnabled={false}
          removeClippedSubviews={false}
        />
      ) : (
        <Text style={styles.emptyText}>Chưa có bình luận</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: HomeColors.neutralN02,
    backgroundColor: HomeColors.white,
    paddingVertical: Spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: HomeColors.neutralN01,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    maxHeight: 80,
  },
  sendButton: {
    padding: Spacing.xs,
  },
  loading: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  commentItem: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: HomeColors.neutralN01,
  },
  commentContent: {
    flex: 1,
  },
  commentBubble: {
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 16,
    padding: Spacing.sm,
  },
  commentAuthor: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    marginBottom: 2,
  },
  commentText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    lineHeight: 18,
  },
  commentActions: {
    flexDirection: 'row',
    marginTop: 4,
    gap: Spacing.md,
  },
  commentTime: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralMain,
  },
  deleteText: {
    fontSize: FontSizes.caption,
    color: HomeColors.redMain,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
    paddingVertical: Spacing.lg,
  },
});
