/**
 * Comments Screen
 * Màn hình hiển thị và thêm comments cho post
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Text,
  KeyboardAvoidingView,
  Platform,
  Alert,
  RefreshControl,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import PostService from '@/services/post.service';
import type { Comment } from '@/services/post.service';
import { CommentItem } from '@/components/post/CommentItem';
import { CommentInput } from '@/components/post/CommentInput';
import { HomeColors } from '@/constants/home';

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    loadComments();
  }, [id]);

  const loadComments = async () => {
    try {
      setIsLoading(true);
      const response = await PostService.getComments(id!, 1, 50);
      setComments(response.comments);
      console.log('[CommentsScreen] Loaded:', response.comments.length);
    } catch (error: any) {
      console.error('[CommentsScreen] Error:', error);
      Alert.alert('Lỗi', 'Không thể tải bình luận');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadComments();
    setIsRefreshing(false);
  };

  const handleSubmit = async () => {
    if (!newComment.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập nội dung');
      return;
    }

    try {
      setIsSubmitting(true);
      const comment = await PostService.addComment(id!, newComment.trim());
      setComments([comment, ...comments]);
      setNewComment('');
      console.log('[CommentsScreen] Added:', comment._id);
    } catch (error: any) {
      console.error('[CommentsScreen] Submit error:', error);
      Alert.alert('Lỗi', error.message || 'Không thể gửi bình luận');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    Alert.alert(
      'Xóa bình luận',
      'Bạn có chắc chắn?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await PostService.deleteComment(id!, commentId);
              setComments(comments.filter(c => c._id !== commentId));
              Alert.alert('Thành công', 'Đã xóa bình luận');
            } catch (error: any) {
              Alert.alert('Lỗi', 'Không thể xóa');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={HomeColors.primary} />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: `Bình luận (${comments.length})`,
          headerShown: true,
          headerStyle: { backgroundColor: HomeColors.white },
        }}
      />
      
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <FlatList
          data={comments}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <CommentItem comment={item} onDelete={handleDelete} />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Chưa có bình luận</Text>
            </View>
          }
          contentContainerStyle={comments.length === 0 ? styles.emptyList : undefined}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={HomeColors.primary}
            />
          }
        />

        <CommentInput
          value={newComment}
          onChangeText={setNewComment}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HomeColors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: HomeColors.white,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: HomeColors.neutralMain,
  },
  emptyList: {
    flex: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: HomeColors.neutralMain,
  },
});
