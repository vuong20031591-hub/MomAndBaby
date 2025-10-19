/**
 * Article Comment Section Component
 * Full Facebook-style comment features for Handbook articles
 */

import { CommentActions } from '@/components/home/CommunityFeed/CommentActions';
import EditCommentModal from '@/components/home/CommunityFeed/EditCommentModal';
import { authService } from '@/services';
import handbookService, { HandbookComment } from '@/services/handbook.service';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActionSheetIOS,
    ActivityIndicator,
    Alert,
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// Colors
const Colors = {
  primary: '#FF6B9D',
  white: '#FFFFFF',
  neutralMain: '#666666',
  neutralN01: '#F5F5F5',
  neutralN02: '#E5E5E5',
  neutralN08: '#1A1A1A',
  redMain: '#FF3B30',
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

interface ArticleCommentSectionProps {
  articleId: string;
}

export const ArticleCommentSection: React.FC<ArticleCommentSectionProps> = ({
  articleId,
}) => {
  const [comments, setComments] = useState<HandbookComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ commentId: string; userName: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<HandbookComment | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Get current user
  useEffect(() => {
    authService.getCurrentUser()
      .then(user => {
        setCurrentUserId(user.id);
        setUserAvatar(user.avatar);
      })
      .catch(() => {});
  }, []);

  // Load comments
  const loadComments = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await handbookService.getComments(articleId);
      setComments(response.comments);
    } catch (error: any) {
      console.error('[ArticleCommentSection] Load error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  // Format time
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

  // Handle submit comment
  const handleSubmit = async () => {
    if (!newComment.trim()) return;

    try {
      setIsSubmitting(true);

      if (replyingTo) {
        // Reply to comment
        await handbookService.addComment(
          articleId,
          newComment.trim(),
          replyingTo.commentId
        );

        // Reload comments to ensure full data is displayed
        await loadComments();
        setReplyingTo(null);
      } else {
        // Regular comment
        await handbookService.addComment(articleId, newComment.trim());
        // Reload comments to ensure full data is displayed
        await loadComments();
      }

      setNewComment('');
    } catch (error: any) {
      console.error('[ArticleCommentSection] Submit error:', error);
      Alert.alert('Lỗi', 'Không thể gửi bình luận');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle like comment
  const handleLike = async (commentId: string, isReply: boolean = false, parentId?: string) => {
    // Find target comment BEFORE optimistic update
    const comment = comments.find(c => c._id === commentId || c.replies?.some(r => r._id === commentId));
    const targetComment = comment?._id === commentId ? comment : comment?.replies?.find(r => r._id === commentId);

    if (!targetComment) {
      console.error('[ArticleCommentSection] Target comment not found:', commentId);
      return;
    }

    const wasLiked = targetComment.isLiked;

    const updateComment = (c: HandbookComment) => {
      if (c._id === commentId) {
        return {
          ...c,
          isLiked: !c.isLiked,
          likesCount: c.isLiked ? c.likesCount - 1 : c.likesCount + 1,
        };
      }
      return c;
    };

    // Optimistic update
    if (isReply && parentId) {
      setComments(prev => prev.map(c => {
        if (c._id === parentId) {
          return {
            ...c,
            replies: c.replies?.map(updateComment),
          };
        }
        return c;
      }));
    } else {
      setComments(prev => prev.map(updateComment));
    }

    try {
      if (wasLiked) {
        await handbookService.unlikeComment(commentId);
      } else {
        await handbookService.likeComment(commentId);
      }
    } catch (error: any) {
      console.error('[ArticleCommentSection] Like error:', error);
      // Revert on error
      if (isReply && parentId) {
        setComments(prev => prev.map(c => {
          if (c._id === parentId) {
            return {
              ...c,
              replies: c.replies?.map(updateComment),
            };
          }
          return c;
        }));
      } else {
        setComments(prev => prev.map(updateComment));
      }
    }
  };

  // Show comment options (Edit/Delete)
  const showCommentOptions = (comment: HandbookComment) => {
    const isOwn = currentUserId === comment.author._id;
    if (!isOwn) return;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Hủy', 'Sửa', 'Xóa'],
          destructiveButtonIndex: 2,
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            handleEdit(comment);
          } else if (buttonIndex === 2) {
            handleDelete(comment._id);
          }
        }
      );
    } else {
      // Android - show alert
      Alert.alert(
        'Tùy chọn',
        'Chọn hành động',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Sửa', onPress: () => handleEdit(comment) },
          { text: 'Xóa', style: 'destructive', onPress: () => handleDelete(comment._id) },
        ]
      );
    }
  };

  // Handle edit comment
  const handleEdit = useCallback((comment: HandbookComment) => {
    setEditingComment(comment);
    setEditModalVisible(true);
  }, []);

  // Handle save edited comment
  const handleSaveEdit = async (newContent: string) => {
    if (!editingComment) return;

    try {
      await handbookService.editComment(editingComment._id, newContent);
      // Reload comments to ensure full data is displayed
      await loadComments();
      setEditModalVisible(false);
      setEditingComment(null);
    } catch (error: any) {
      console.error('[ArticleCommentSection] Edit error:', error);
      Alert.alert('Lỗi', 'Không thể sửa bình luận');
    }
  };

  // Handle delete comment
  const handleDelete = async (commentId: string) => {
    Alert.alert(
      'Xóa bình luận',
      'Bạn có chắc muốn xóa bình luận này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await handbookService.deleteComment(commentId);
              // Reload comments to ensure UI is updated
              await loadComments();
            } catch (error: any) {
              console.error('[ArticleCommentSection] Delete error:', error);
              Alert.alert('Lỗi', 'Không thể xóa bình luận');
            }
          },
        },
      ]
    );
  };

  // Handle reply
  const handleReply = useCallback((commentId: string, userName: string) => {
    setReplyingTo({ commentId, userName });
    setNewComment(`@${userName} `);
  }, []);

  // Handle view replies
  const handleViewReplies = useCallback(async (commentId: string) => {
    try {
      const response = await handbookService.getCommentReplies(commentId);
      console.log('[ArticleCommentSection] Loaded replies:', response.replies.length);
      // Update comment to show/hide replies
      setComments(prev => prev.map(c => {
        if (c._id === commentId) {
          const newShowReplies = !c.showReplies;
          console.log('[ArticleCommentSection] Toggle showReplies:', newShowReplies);
          return {
            ...c,
            replies: response.replies,
            showReplies: newShowReplies,
          };
        }
        return c;
      }));
    } catch (error) {
      console.error('[ArticleCommentSection] Load replies error:', error);
    }
  }, []);

  // Render comment
  const renderComment = ({ item }: { item: HandbookComment }) => {
    if (!item || !item.author) return null;

    return (
      <View style={styles.commentContainer}>
        <Image
          source={
            item.author.avatar
              ? { uri: item.author.avatar }
              : require('@/assets/images/avatar-default/avatar-default.png')
          }
          style={styles.avatar}
          contentFit="cover"
        />

        <View style={styles.commentContent}>
          <TouchableOpacity
            onLongPress={() => showCommentOptions(item)}
            style={styles.commentBubble}
          >
            <Text style={styles.commentAuthor}>{item.author.fullName}</Text>
            <Text style={styles.commentText}>{item.content}</Text>
          </TouchableOpacity>

          <CommentActions
            likesCount={item.likesCount}
            repliesCount={item.repliesCount}
            isLiked={item.isLiked || false}
            isEdited={item.isEdited || false}
            timeAgo={formatTime(item.createdAt)}
            onLike={() => handleLike(item._id)}
            onReply={() => handleReply(item._id, item.author.fullName)}
            onViewReplies={item.repliesCount > 0 ? () => handleViewReplies(item._id) : undefined}
          />

          {/* Nested Replies - Always show if has replies (like Post) */}
          {item.replies && item.replies.length > 0 && (
            <View style={styles.repliesContainer}>
              {item.replies.map(reply => (
                <View key={reply._id} style={styles.replyContainer}>
                  <Image
                    source={
                      reply.author?.avatar
                        ? { uri: reply.author.avatar }
                        : require('@/assets/images/avatar-default/avatar-default.png')
                    }
                    style={styles.replyAvatar}
                    contentFit="cover"
                  />
                  <View style={styles.replyContent}>
                    <TouchableOpacity
                      onLongPress={() => showCommentOptions(reply)}
                      style={styles.replyBubble}
                    >
                      <Text style={styles.replyAuthor}>{reply.author?.fullName || 'Unknown'}</Text>
                      <Text style={styles.replyText}>{reply.content}</Text>
                    </TouchableOpacity>
                    <CommentActions
                      likesCount={reply.likesCount}
                      repliesCount={0}
                      isLiked={reply.isLiked || false}
                      isEdited={reply.isEdited || false}
                      timeAgo={formatTime(reply.createdAt)}
                      onLike={() => handleLike(reply._id, true, item._id)}
                      onReply={() => handleReply(item._id, reply.author?.fullName || 'User')}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Comment Input */}
      <View style={styles.inputContainer}>
        {replyingTo && (
          <View style={styles.replyIndicator}>
            <Text style={styles.replyIndicatorText}>
              Đang phản hồi <Text style={styles.replyName}>{replyingTo.userName}</Text>
            </Text>
            <TouchableOpacity onPress={() => {
              setReplyingTo(null);
              setNewComment('');
            }}>
              <Ionicons name="close-circle" size={20} color={Colors.neutralMain} />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputRow}>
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
              placeholderTextColor={Colors.neutralMain}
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
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <Ionicons name="send" size={20} color={Colors.primary} />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Comments List */}
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      ) : comments.length > 0 ? (
        <FlatList
          data={comments}
          keyExtractor={(item) => item._id}
          renderItem={renderComment}
          scrollEnabled={false}
        />
      ) : (
        <Text style={styles.emptyText}>Chưa có bình luận</Text>
      )}

      {/* Edit Comment Modal */}
      {editingComment && (
        <EditCommentModal
          visible={editModalVisible}
          initialContent={editingComment.content}
          onClose={() => {
            setEditModalVisible(false);
            setEditingComment(null);
          }}
          onSave={handleSaveEdit}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
  },
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.neutralN02,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  replyIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.neutralN01,
    borderRadius: 8,
  },
  replyIndicatorText: {
    fontSize: FontSizes.sm,
    color: Colors.neutralMain,
  },
  replyName: {
    fontWeight: '600',
    color: Colors.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.neutralN02,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.neutralN01,
    borderRadius: 20,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.sm,
    color: Colors.neutralN08,
    maxHeight: 100,
    minHeight: 40,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loading: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    padding: Spacing.lg,
    color: Colors.neutralMain,
    fontSize: FontSizes.sm,
  },
  commentContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.neutralN01,
  },
  commentContent: {
    flex: 1,
  },
  commentBubble: {
    backgroundColor: Colors.neutralN01,
    borderRadius: 16,
    padding: Spacing.md,
  },
  commentAuthor: {
    fontSize: FontSizes.sm,
    fontWeight: '700',
    color: Colors.neutralN08,
    marginBottom: Spacing.xs,
  },
  commentText: {
    fontSize: FontSizes.sm,
    color: Colors.neutralN08,
    lineHeight: 20,
  },
  commentActions: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
    gap: Spacing.md,
    alignItems: 'center',
  },
  actionText: {
    fontSize: FontSizes.xs,
    color: Colors.neutralMain,
  },
  actionTextActive: {
    color: Colors.primary,
  },
  countText: {
    fontSize: FontSizes.xs,
    color: Colors.neutralMain,
  },
  timeText: {
    fontSize: FontSizes.xs,
    color: Colors.neutralMain,
  },
  deleteText: {
    fontSize: FontSizes.xs,
    color: Colors.redMain,
    fontWeight: '600',
  },
  repliesContainer: {
    marginTop: Spacing.sm,
    marginLeft: Spacing.lg,
  },
  replyContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  replyAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.neutralN01,
  },
  replyContent: {
    flex: 1,
  },
  replyBubble: {
    backgroundColor: Colors.neutralN01,
    borderRadius: 12,
    padding: Spacing.sm,
  },
  replyAuthor: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: Colors.neutralN08,
    marginBottom: Spacing.xs,
  },
  replyText: {
    fontSize: FontSizes.xs,
    color: Colors.neutralN08,
    lineHeight: 18,
  },
});

