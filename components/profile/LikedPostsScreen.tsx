/**
 * Liked Posts Screen
 * Hiển thị danh sách bài viết đã thích
 */

import { showAlert } from '@/components/common/CustomAlert';
import { PostCard } from '@/components/home/CommunityFeed/PostCard';
import { PostOptionsModal } from '@/components/home/CommunityFeed/PostOptionsModal';
import { EditPostModal } from '@/components/home/CommunityFeed/EditPostModal';
import { HomeColors } from '@/constants/home';
import { ProfileColors, ProfileDimensions, scaleSize } from '@/constants/profile';
import { authService } from '@/services';
import PostService from '@/services/post.service';
import type { CommunityPost } from '@/types/home';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export const LikedPostsScreen: React.FC = () => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  
  // Post options modal state
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [postToEdit, setPostToEdit] = useState<CommunityPost | null>(null);

  useEffect(() => {
    loadUserAndPosts();
  }, []);

  const loadUserAndPosts = async () => {
    try {
      const user = await authService.getCurrentUser();
      setCurrentUserId(user._id || user.id || '');
      await loadLikedPosts();
    } catch (error) {
      console.error('[LikedPostsScreen] Error loading user:', error);
      await loadLikedPosts();
    }
  };

  const loadLikedPosts = async (page = 1) => {
    try {
      setIsLoading(page === 1);
      
      const response = await PostService.getLikedPosts(page, 20);
      
      // Convert to CommunityPost format
      const convertedPosts: CommunityPost[] = response.posts.map((post: any) => {
        const author = post.authorId || post.author || {};
        let avatarSource: any;
        if (author.avatar && author.avatar.startsWith('http')) {
          avatarSource = { uri: author.avatar };
        } else {
          avatarSource = require('@/assets/images/avatar-default/avatar-default.png');
        }
        
        return {
          id: post._id,
          author: {
            id: author._id || author.id,
            name: author.name || author.fullName || 'Unknown',
            avatar: avatarSource,
            role: author.role || 'pregnant',
          },
          content: post.content,
          timestamp: formatPostTime(post.createdAt),
          images: post.images || [],
          isLiked: true, // Always true for liked posts
          likes: post.engagement?.likesCount || 0,
          comments: post.engagement?.commentsCount || 0,
          shares: post.engagement?.sharesCount || 0,
          isBookmarked: post.isBookmarked || false,
          visibility: post.visibility || 'public',
          allowComments: post.allowComments !== false,
        };
      });
      
      if (page === 1) {
        setPosts(convertedPosts);
      } else {
        setPosts(prev => [...prev, ...convertedPosts]);
      }
      
      setHasMore(convertedPosts.length >= 20);
      setCurrentPage(page);
    } catch (error: any) {
      console.error('[LikedPostsScreen] Error loading posts:', error);
      showAlert('Lỗi', 'Không thể tải bài viết', undefined, 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const formatPostTime = (createdAt: string): string => {
    const now = new Date();
    const postDate = new Date(createdAt);
    const diffMs = now.getTime() - postDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} ngày trước`;
    
    return postDate.toLocaleDateString('vi-VN');
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadLikedPosts(1);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      loadLikedPosts(currentPage + 1);
    }
  };

  const handleLike = useCallback(async (postId: string) => {
    // Optimistic update
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const wasLiked = post.isLiked;
    
    // Update UI immediately
    setPosts((prevPosts) =>
      prevPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              isLiked: !p.isLiked,
              likes: p.isLiked ? p.likes - 1 : p.likes + 1,
            }
          : p
      )
    );

    try {
      // Call API
      if (wasLiked) {
        await PostService.unlikePost(postId);
        // Remove from liked posts list when unliked
        setPosts(prev => prev.filter(p => p.id !== postId));
      } else {
        await PostService.likePost(postId);
      }
    } catch (error: any) {
      console.error('[LikedPostsScreen] Like error:', error);
      // Revert on error
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                isLiked: wasLiked,
                likes: wasLiked ? p.likes + 1 : p.likes - 1,
              }
            : p
        )
      );
      showAlert('Lỗi', 'Không thể cập nhật yêu thích', undefined, 'error');
    }
  }, [posts]);

  const handleComment = useCallback((postId: string) => {
    // Toggle comment visibility for this post
    setPosts((prevPosts) =>
      prevPosts.map((p) =>
        p.id === postId
          ? { ...p, showComments: !p.showComments }
          : p
      )
    );
  }, []);

  const handleShare = useCallback(async (postId: string) => {
    try {
      await PostService.sharePost(postId);
      // Update share count
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                shares: (p.shares || 0) + 1,
              }
            : p
        )
      );
      showAlert('Thành công', 'Đã chia sẻ bài viết', undefined, 'success');
    } catch (error: any) {
      console.error('[LikedPostsScreen] Share error:', error);
      showAlert('Lỗi', 'Không thể chia sẻ bài viết', undefined, 'error');
    }
  }, []);

  const handleMore = useCallback((postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (post) {
      setSelectedPost(post);
      setOptionsVisible(true);
    }
  }, [posts]);

  // Handle delete post
  const handleDeletePost = useCallback(async () => {
    if (!selectedPost) return;
    
    try {
      console.log('[LikedPostsScreen] Đang xóa bài viết:', selectedPost.id);
      await PostService.deletePost(selectedPost.id);
      
      // Xóa khỏi UI ngay lập tức
      setPosts(prev => prev.filter(p => p.id !== selectedPost.id));
      
      showAlert('Thành công', 'Đã xóa bài viết', undefined, 'success');
      console.log('[LikedPostsScreen] Xóa bài viết thành công');
    } catch (error: any) {
      console.error('[LikedPostsScreen] Lỗi xóa bài viết:', error);
      showAlert('Lỗi', 'Không thể xóa bài viết. Vui lòng thử lại.', undefined, 'error');
    }
  }, [selectedPost]);

  // Handle report post
  const handleReportPost = useCallback(() => {
    if (!selectedPost) return;
    
    showAlert(
      'Báo cáo bài viết',
      'Bạn muốn báo cáo bài viết này vì lý do gì?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Spam', onPress: () => submitReport('spam') },
        { text: 'Nội dung không phù hợp', onPress: () => submitReport('inappropriate') },
      ]
    );
  }, [selectedPost]);

  const submitReport = async (reason: string) => {
    if (!selectedPost) return;
    
    try {
      await PostService.reportPost(selectedPost.id, reason, '');
      showAlert('Thành công', 'Đã gửi báo cáo', undefined, 'success');
    } catch (error) {
      showAlert('Lỗi', 'Không thể gửi báo cáo', undefined, 'error');
    }
  };

  // Handle hide post
  const handleHidePost = useCallback(async () => {
    if (!selectedPost) return;
    
    try {
      await PostService.hidePost(selectedPost.id);
      setPosts(prev => prev.filter(p => p.id !== selectedPost.id));
      showAlert('', 'Đã ẩn bài viết', undefined, 'success');
    } catch (error) {
      showAlert('Lỗi', 'Không thể ẩn bài viết', undefined, 'error');
    }
  }, [selectedPost]);

  // Handle save/unsave post
  const handleSavePost = useCallback(async () => {
    if (!selectedPost) return;
    
    try {
      if (selectedPost.isBookmarked) {
        console.log('[LikedPostsScreen] Đang bỏ lưu bài viết:', selectedPost.id);
        await PostService.unsavePost(selectedPost.id);
        setPosts(prev => prev.map(p =>
          p.id === selectedPost.id
            ? { ...p, isBookmarked: false }
            : p
        ));
        showAlert('', 'Đã bỏ lưu bài viết', undefined, 'success');
      } else {
        console.log('[LikedPostsScreen] Đang lưu bài viết:', selectedPost.id);
        await PostService.savePost(selectedPost.id);
        setPosts(prev => prev.map(p =>
          p.id === selectedPost.id
            ? { ...p, isBookmarked: true }
            : p
        ));
        showAlert('', 'Đã lưu bài viết', undefined, 'success');
      }
    } catch (error: any) {
      console.error('[LikedPostsScreen] Lỗi lưu bài viết:', error);
      showAlert('Lỗi', 'Không thể lưu bài viết', undefined, 'error');
    }
  }, [selectedPost]);

  // Handle edit post - Open edit modal
  const handleEditPost = useCallback(() => {
    if (!selectedPost) return;
    setPostToEdit(selectedPost);
    setEditModalVisible(true);
    console.log('[LikedPostsScreen] Opening edit modal for post:', selectedPost.id);
  }, [selectedPost]);

  // Handle save edited post
  const handleSaveEdit = useCallback(async (data: {
    content: string;
    images?: string[];
    visibility: 'public' | 'family' | 'private';
    allowComments: boolean;
  }) => {
    if (!postToEdit) return;
    
    try {
      console.log('[LikedPostsScreen] Saving edited post:', postToEdit.id, data);
      
      // Update via API
      await PostService.updatePost(postToEdit.id, {
        content: data.content,
        images: data.images,
        visibility: data.visibility,
        allowComments: data.allowComments,
      });
      
      // Update local state
      setPosts(prev => prev.map(p => 
        p.id === postToEdit.id
          ? {
              ...p,
              content: data.content,
              images: data.images || [],
              visibility: data.visibility,
              allowComments: data.allowComments,
            }
          : p
      ));
      
      showAlert('Thành công', 'Đã cập nhật bài viết', undefined, 'success');
      setEditModalVisible(false);
      setPostToEdit(null);
      console.log('[LikedPostsScreen] Post updated successfully');
    } catch (error: any) {
      console.error('[LikedPostsScreen] Error saving edit:', error);
      throw error; // Let EditPostModal handle the error display
    }
  }, [postToEdit]);

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="heart-outline" size={80} color={ProfileColors.textSecondary} />
      <Text style={styles.emptyTitle}>Chưa có bài viết đã thích</Text>
      <Text style={styles.emptyDescription}>
        Các bài viết bạn thích sẽ xuất hiện ở đây
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={HomeColors.primary} />
      </View>
    );
  };

  if (isLoading && currentPage === 1) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        
        {/* Header with Gradient */}
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={[ProfileColors.gradientStart, ProfileColors.gradientEnd]}
            style={styles.gradient}
          />
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={ProfileColors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Bài viết đã thích</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        
        {/* Spacer */}
        <View style={styles.spacer} />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={HomeColors.primary} />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Header with Gradient */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={[ProfileColors.gradientStart, ProfileColors.gradientEnd]}
          style={styles.gradient}
        />
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color={ProfileColors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Bài viết đã thích</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      <FlatList
        data={posts}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLike={handleLike}
            onComment={handleComment}
            onShare={handleShare}
            onMore={handleMore}
          />
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={posts.length === 0 ? styles.emptyList : styles.listContent}
        ListHeaderComponent={<View style={styles.listHeader} />}   
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[HomeColors.primary]}
          />
        }
      />

      {/* Post Options Modal */}
      <PostOptionsModal
        visible={optionsVisible}
        onClose={() => {
          setOptionsVisible(false);
          setSelectedPost(null);
        }}
        isOwnPost={selectedPost?.author.id === currentUserId}
        postId={selectedPost?.id || ''}
        isBookmarked={selectedPost?.isBookmarked || false}
        onEdit={handleEditPost}
        onDelete={handleDeletePost}
        onReport={handleReportPost}
        onSave={handleSavePost}
        onHide={handleHidePost}
      />

      {/* Edit Post Modal */}
      {postToEdit && (
        <EditPostModal
          visible={editModalVisible}
          onClose={() => {
            setEditModalVisible(false);
            setPostToEdit(null);
          }}
          postId={postToEdit.id}
          initialContent={postToEdit.content}
          initialImages={postToEdit.images}
          initialVisibility={postToEdit.visibility || 'public'}
          initialAllowComments={postToEdit.allowComments !== false}
          onSave={handleSaveEdit}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ProfileColors.background,
  },
  headerContainer: {
    position: 'relative',
    zIndex: 1,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(ProfileDimensions.gradientHeight + 60),
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(60),
    paddingBottom: scaleSize(16),
  },
  backButton: {
    width: scaleSize(40),
    height: scaleSize(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    color: ProfileColors.textPrimary,
  },
  placeholder: {
    width: scaleSize(40),
  },
  spacer: {
    height: scaleSize(12),
  },
  listHeader:{
    height: scaleSize(48),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(16),
  },
  loadingText: {
    fontSize: 16,
    color: ProfileColors.textSecondary,
  },
  listContent: {
    paddingTop: scaleSize(8),
    paddingBottom: scaleSize(16),
  },
  emptyList: {
    flex: 1,
    paddingTop: scaleSize(80),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: scaleSize(120),
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: ProfileColors.textPrimary,
    marginTop: scaleSize(24),
    marginBottom: scaleSize(8),
  },
  emptyDescription: {
    fontSize: 14,
    color: ProfileColors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  footerLoader: {
    paddingVertical: scaleSize(20),
    alignItems: 'center',
  },
});
