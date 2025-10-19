/**
 * Inline Comment Section Component V2
 * Full Facebook-style comment features
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ActionSheetIOS,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';
import PostService from '@/services/post.service';
import type { Comment } from '@/services/post.service';
import { authService } from '@/services';
import { getImageUrl } from '@/utils/image-url';
import { CommentActions } from './CommentActions';
import { EditCommentModal } from './EditCommentModal';
import { CommentLikesModal } from './CommentLikesModal';
import { showAlert } from '@/components/common/CustomAlert';
import { ReplyInputBox } from './ReplyInputBox';

interface InlineCommentSectionProps {
  postId: string;
}

export const InlineCommentSection: React.FC<InlineCommentSectionProps> = ({ postId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ commentId: string; userName: string } | null>(null);
  const [replyText, setReplyText] = useState(''); // Text for reply input
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  
  // Modals
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [likesModalVisible, setLikesModalVisible] = useState(false);
  const [viewingLikesCommentId, setViewingLikesCommentId] = useState<string>('');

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
      const response = await PostService.getComments(postId, 1, 20);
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
      
      if (replyingTo) {
        // Reply to comment - add to parent comment's replies
        const reply = await PostService.addComment(postId, newComment.trim(), replyingTo.commentId);
        
        // Add reply to parent comment's replies array
        setComments(prev => prev.map(c => {
          if (c._id === replyingTo.commentId) {
            return {
              ...c,
              replies: [...(c.replies || []), reply],
              repliesCount: c.repliesCount + 1,
              showReplies: true,
            };
          }
          return c;
        }));
        
        setReplyingTo(null);
      } else {
        // Regular comment - add to top
        const comment = await PostService.addComment(postId, newComment.trim());
        setComments([comment, ...comments]);
      }
      
      setNewComment('');
    } catch (error: any) {
      console.error('[InlineComment] Submit error:', error);
      showAlert('Lỗi', 'Không thể gửi bình luận', undefined, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = useCallback(async (commentId: string, isReply: boolean = false, parentId?: string) => {
    // Optimistic update
    setComments(prev => prev.map(c => {
      if (isReply && parentId && c._id === parentId) {
        // Update reply like
        return {
          ...c,
          replies: c.replies?.map(r => {
            if (r._id === commentId) {
              return {
                ...r,
                isLiked: !r.isLiked,
                likesCount: r.isLiked ? r.likesCount - 1 : r.likesCount + 1,
              };
            }
            return r;
          }),
        };
      } else if (!isReply && c._id === commentId) {
        // Update comment like
        return {
          ...c,
          isLiked: !c.isLiked,
          likesCount: c.isLiked ? c.likesCount - 1 : c.likesCount + 1,
        };
      }
      return c;
    }));

    try {
      // Find the comment/reply to check current state
      let isLiked = false;
      if (isReply && parentId) {
        const parent = comments.find(c => c._id === parentId);
        const reply = parent?.replies?.find(r => r._id === commentId);
        isLiked = reply?.isLiked || false;
      } else {
        const comment = comments.find(c => c._id === commentId);
        isLiked = comment?.isLiked || false;
      }

      if (isLiked) {
        await PostService.unlikeComment(commentId);
      } else {
        await PostService.likeComment(commentId);
      }
    } catch (error) {
      // Revert on error
      setComments(prev => prev.map(c => {
        if (isReply && parentId && c._id === parentId) {
          return {
            ...c,
            replies: c.replies?.map(r => {
              if (r._id === commentId) {
                return {
                  ...r,
                  isLiked: !r.isLiked,
                  likesCount: r.isLiked ? r.likesCount - 1 : r.likesCount + 1,
                };
              }
              return r;
            }),
          };
        } else if (!isReply && c._id === commentId) {
          return {
            ...c,
            isLiked: !c.isLiked,
            likesCount: c.isLiked ? c.likesCount - 1 : c.likesCount + 1,
          };
        }
        return c;
      }));
      showAlert('Lỗi', 'Không thể thích bình luận', undefined, 'error');
    }
  }, [comments]);

  const handleReply = useCallback((commentId: string, userName: string) => {
    setReplyingTo({ commentId, userName });
    setNewComment(`@${userName} `);
  }, []);

  const handleEdit = useCallback((comment: Comment, isReply: boolean = false, parentId?: string) => {
    setEditingComment({ ...comment, isReply, parentId } as any);
    setEditModalVisible(true);
  }, []);

  const handleSaveEdit = async (newContent: string) => {
    if (!editingComment) return;

    try {
      const updatedComment = await PostService.editComment(editingComment._id, newContent);
      const isReply = (editingComment as any).isReply;
      const parentId = (editingComment as any).parentId;
      
      setComments(prev => prev.map(c => {
        // Edit reply trong nested array
        if (isReply && parentId && c._id === parentId) {
          return {
            ...c,
            replies: c.replies?.map(r => {
              if (r._id === updatedComment._id) {
                return {
                  ...r,
                  content: updatedComment.content,
                  isEdited: updatedComment.isEdited,
                  editedAt: updatedComment.editedAt,
                  updatedAt: updatedComment.updatedAt,
                };
              }
              return r;
            }),
          };
        }
        
        // Edit comment top-level
        if (!isReply && c._id === updatedComment._id) {
          return {
            ...c,  // ← Keep ALL old data (including replies, showReplies, etc.)
            content: updatedComment.content,
            isEdited: updatedComment.isEdited,
            editedAt: updatedComment.editedAt,
            updatedAt: updatedComment.updatedAt,
          };
        }
        
        return c;
      }));
      
      showAlert('Thành công', isReply ? 'Đã cập nhật phản hồi' : 'Đã cập nhật bình luận', undefined, 'success');
    } catch (error) {
      showAlert('Lỗi', 'Không thể cập nhật', undefined, 'error');
    }
  };

  const handleDelete = async (commentId: string, isReply: boolean = false, parentId?: string) => {
    showAlert(
      isReply ? 'Xóa phản hồi' : 'Xóa bình luận',
      'Bạn có chắc chắn muốn xóa?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('[InlineComment] Deleting:', commentId, 'isReply:', isReply, 'parentId:', parentId);
              await PostService.deleteComment(commentId);
              console.log('[InlineComment] Delete API success');
              
              if (isReply && parentId) {
                // Xóa reply khỏi parent comment's replies array
                setComments(prev => {
                  const updated = prev.map(c => {
                    if (c._id === parentId) {
                      return {
                        ...c,
                        replies: c.replies?.filter(r => r._id !== commentId) || [],
                        repliesCount: Math.max(0, c.repliesCount - 1),
                      };
                    }
                    return c;
                  });
                  console.log('[InlineComment] Updated state after reply delete');
                  return updated;
                });
                showAlert('Thành công', 'Đã xóa phản hồi', undefined, 'success');
              } else {
                // ✅ FIX: Dùng prev thay vì comments
                setComments(prev => {
                  const updated = prev.filter(c => c._id !== commentId);
                  console.log('[InlineComment] Updated state after comment delete, remaining:', updated.length);
                  return updated;
                });
                showAlert('Thành công', 'Đã xóa bình luận', undefined, 'success');
              }
            } catch (error) {
              console.error('[InlineComment] Delete error:', error);
              showAlert('Lỗi', 'Không thể xóa', undefined, 'error');
            }
          },
        },
      ],
      'warning'
    );
  };

  const handleViewLikes = useCallback((commentId: string) => {
    setViewingLikesCommentId(commentId);
    setLikesModalVisible(true);
  }, []);

  const handleViewReplies = useCallback(async (commentId: string) => {
    try {
      const response = await PostService.getCommentReplies(commentId);
      // Update comment to show replies
      setComments(prev => prev.map(c => {
        if (c._id === commentId) {
          return {
            ...c,
            replies: response.comments,
            showReplies: !c.showReplies,
          };
        }
        return c;
      }));
    } catch (error) {
      showAlert('Lỗi', 'Không thể tải phản hồi', undefined, 'error');
    }
  }, []);

  const showCommentOptions = (comment: Comment, isReply: boolean = false, parentId?: string) => {
    const isOwn = currentUserId === comment.author._id;
    
    if (Platform.OS === 'ios') {
      const options = isOwn 
        ? ['Hủy', 'Sửa', 'Xóa']
        : ['Hủy', 'Phản hồi'];
      
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: 0,
          destructiveButtonIndex: isOwn ? 2 : undefined,
        },
        (buttonIndex) => {
          if (isOwn) {
            if (buttonIndex === 1) handleEdit(comment, isReply, parentId);
            if (buttonIndex === 2) handleDelete(comment._id, isReply, parentId);
          } else {
            if (buttonIndex === 1) {
              const replyTargetId = isReply && parentId ? parentId : comment._id;
              handleReply(replyTargetId, comment.author.fullName);
            }
          }
        }
      );
    } else {
      // Android - show alert dialog
      if (isOwn) {
        showAlert(
          'Tùy chọn',
          'Chọn hành động',
          [
            { text: 'Hủy', style: 'cancel' },
            { text: 'Sửa', onPress: () => handleEdit(comment, isReply, parentId) },
            { text: 'Xóa', style: 'destructive', onPress: () => handleDelete(comment._id, isReply, parentId) },
          ],
          'info'
        );
      } else {
        const replyTargetId = isReply && parentId ? parentId : comment._id;
        handleReply(replyTargetId, comment.author.fullName);
      }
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

  const renderReply = (reply: Comment, parentId: string) => (
    <View key={reply._id} style={styles.replyItem}>
      <Image
        source={
          reply.author.avatar
            ? { uri: getImageUrl(reply.author.avatar) || reply.author.avatar }
            : require('@/assets/images/avatar-default/avatar-default.png')
        }
        style={styles.replyAvatar}
        contentFit="cover"
      />
      <View style={styles.replyContent}>
        <TouchableOpacity
          onLongPress={() => showCommentOptions(reply, true, parentId)}
          style={styles.replyBubble}
        >
          <Text style={styles.replyAuthor}>{reply.author.fullName}</Text>
          <Text style={styles.replyText}>{reply.content}</Text>
        </TouchableOpacity>
        <CommentActions
          likesCount={reply.likesCount}
          repliesCount={0}
          isLiked={reply.isLiked}
          isEdited={reply.isEdited}
          timeAgo={formatTime(reply.createdAt)}
          onLike={() => handleLike(reply._id, true, parentId)}
          onReply={() => handleReply(parentId, reply.author.fullName)}
          onViewLikes={() => handleViewLikes(reply._id)}
        />
      </View>
    </View>
  );

  const renderComment = ({ item }: { item: Comment }) => {
    if (!item || !item.author) return null;

    return (
      <View style={styles.commentItem}>
        <Image
          source={
            item.author.avatar
              ? { uri: getImageUrl(item.author.avatar) || item.author.avatar }
              : require('@/assets/images/avatar-default/avatar-default.png')
          }
          style={styles.commentAvatar}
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
            isLiked={item.isLiked}
            isEdited={item.isEdited}
            timeAgo={formatTime(item.createdAt)}
            onLike={() => handleLike(item._id)}
            onReply={() => handleReply(item._id, item.author.fullName)}
            onViewLikes={() => handleViewLikes(item._id)}
            onViewReplies={item.repliesCount > 0 ? () => handleViewReplies(item._id) : undefined}
          />

          {/* Nested Replies - Always show if has replies */}
          {item.replies && item.replies.length > 0 && (
            <View style={styles.repliesContainer}>
              {item.replies.map(reply => renderReply(reply, item._id))}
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
              <Ionicons name="close-circle" size={20} color={HomeColors.neutralMain} />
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

      {/* Modals */}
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

      <CommentLikesModal
        visible={likesModalVisible}
        commentId={viewingLikesCommentId}
        onClose={() => setLikesModalVisible(false)}
      />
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
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  replyIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: HomeColors.primaryP01,
    borderRadius: 8,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  replyIndicatorText: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralMain,
  },
  replyName: {
    fontWeight: '700',
    color: HomeColors.primary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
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
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HomeColors.neutralN01,
  },
  commentContent: {
    flex: 1,
  },
  commentBubble: {
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 16,
    padding: Spacing.md,
  },
  commentAuthor: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    marginBottom: 4,
  },
  commentText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    lineHeight: 20,
  },
  repliesContainer: {
    marginTop: Spacing.sm,
    paddingLeft: Spacing.md,
  },
  replyItem: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  replyAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HomeColors.neutralN01,
  },
  replyContent: {
    flex: 1,
  },
  replyBubble: {
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 12,
    padding: Spacing.sm,
  },
  replyAuthor: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    marginBottom: 2,
  },
  replyText: {
    fontSize: FontSizes.caption,
    color: HomeColors.neutralN08,
    lineHeight: 16,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
    paddingVertical: Spacing.lg,
  },
});
