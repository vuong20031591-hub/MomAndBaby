/**
 * Home Screen Component
 * Màn hình Home chính với tất cả sections
 */

import { HomeColors, scaleSize } from '@/constants/home';
import { getWeekData } from '@/constants/pregnancy-weeks';
import { authService, familyService, motherService, notificationService, type PregnancyStats } from '@/services';
import PostService from '@/services/post.service';
import type { CommunityPost } from '@/types/home';
import { calculateCurrentDayInWeek, formatWeekDateRange, getWeekDateRange } from '@/utils/pregnancy-calculator';
import { getImageUrl } from '@/utils/image-url';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, Text as RNText, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';

import { showAlert } from '@/components/common/CustomAlert';
import { CommunitySection } from './CommunityFeed/CommunitySection';
import { EditPostModal } from './CommunityFeed/EditPostModal';
import { PostOptionsModal } from './CommunityFeed/PostOptionsModal';
import { PostReportModal } from './CommunityFeed/PostReportModal';
import { HomeHeader } from './Header/HomeHeader';
import { PregnancyInfoCard } from './PregnancyInfo/PregnancyInfoCard';
import { QuickActionsGrid } from './QuickActions/QuickActionsGrid';
import { ShareInputBox } from './ShareInput/ShareInputBox';
import { WeekNavigator } from './WeekNavigation/WeekNavigator';

export const HomeScreen: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(2);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null); // Tuần được chọn bởi user, mặc định là null (không chọn)
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pregnancyStats, setPregnancyStats] = useState<PregnancyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<'pregnant' | 'family' | null>(null);
  const [hasRelationship, setHasRelationship] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Post options modal state
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [postToEdit, setPostToEdit] = useState<CommunityPost | null>(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Poll for new notifications every 10 seconds
  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchUnreadNotificationCount();
    }, 10000); // 10 seconds

    return () => clearInterval(pollInterval);
  }, []);

  // Reload user avatar and posts when screen gains focus (after profile edit)
  // ✅ Reload posts every time screen gains focus (after creating post, editing profile, etc.)
  useFocusEffect(
    useCallback(() => {
      const reloadOnFocus = async () => {
        try {
          console.log('[HomeScreen] Focus - Reloading data...');
          
          // Always reload user info
          const user = await authService.getCurrentUser();
          setUserAvatar(user.avatar || null);
          
          // ✅ ALWAYS reload posts when returning to home
          // This ensures new posts appear after creating
          await fetchPosts();
          
          // ✅ Reload notification count (in case user marked all as read)
          await fetchUnreadNotificationCount();
          
          console.log('[HomeScreen] Focus - Reload complete');
        } catch (error) {
          console.error('[HomeScreen] Focus - Failed to reload:', error);
        }
      };
      
      // Reload when screen gains focus
      reloadOnFocus();
    }, []) // ← Empty deps để chạy mỗi lần focus
  );

  /**
   * Load all necessary data based on user role
   */
  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Get current user info to determine role
      const user = await authService.getCurrentUser();
      console.log('[HomeScreen] User loaded:', {
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        hasAvatar: !!user.avatar,
      });
      
      setUserRole(user.role as 'pregnant' | 'family');
      setUserAvatar(user.avatar || null);
      setCurrentUserId(user._id || user.id || '');
      
      // Load unread notification count
      fetchUnreadNotificationCount();
      
      // Load posts
      await fetchPosts();
      
      if (user.role === 'pregnant') {
        // Load own pregnancy stats
        await fetchPregnancyStats();
      } else if (user.role === 'family') {
        // Load mother's pregnancy stats from relationship
        await fetchFamilyPregnancyStats();
      }
    } catch (error: any) {
      console.error('[HomeScreen] Error loading data:', error);
      setIsLoading(false);
    }
  };

  /**
   * Fetch posts from API
   */
  const fetchPosts = async () => {
    try {
      console.log('[HomeScreen] Fetching posts...');
      const response = await PostService.getFeed({ page: 1, limit: 20 });
      
      // Convert API posts to CommunityPost format
      const convertedPosts: CommunityPost[] = response.posts.map((post: any) => {
        // Get author info from populated authorId field
        const author = post.authorId || post.author || {};
        const authorName = author.name || author.fullName || 'Unknown';

        console.log('[HomeScreen] Converting post:', {
          postId: post._id,
          authorField: post.authorId ? 'authorId' : 'author',
          authorName,
          hasAvatar: !!author.avatar,
          avatarUrl: author.avatar,
          hasImages: !!post.images,
          imagesCount: post.images?.length || 0,
          images: post.images,
        });
        
        // Avatar: use URL if available, otherwise use default image
        let avatarSource: any;
        if (author.avatar && typeof author.avatar === 'string') {
          // Check if it's a valid URL
          if (author.avatar.startsWith('http')) {
            const avatarUrl = getImageUrl(author.avatar) || author.avatar;
            avatarSource = { uri: avatarUrl };
            console.log('[HomeScreen] Using avatar URL:', avatarUrl);
          } else {
            console.warn('[HomeScreen] Invalid avatar URL:', author.avatar);
            avatarSource = require('@/assets/images/avatar-default/avatar-default.png');
          }
        } else {
          avatarSource = require('@/assets/images/avatar-default/avatar-default.png');
        }
        
        return {
          id: post._id,
          author: {
            id: author._id || author.id,
            name: authorName,
            avatar: avatarSource,
            role: author.role || 'pregnant',
          },
          content: post.content,
          timestamp: formatPostTime(post.createdAt),
          images: post.images || [],
          isLiked: post.engagement?.isLiked || post.isLiked || false,
          likes: post.engagement?.likesCount || 0,
          comments: post.engagement?.commentsCount || 0,
          shares: post.engagement?.sharesCount || 0,
          isBookmarked: post.isBookmarked || false,
        };
      });
      
      setPosts(convertedPosts);
      console.log('[HomeScreen] Posts loaded:', convertedPosts.length);
    } catch (error: any) {
      console.error('[HomeScreen] Error loading posts:', error);
      setPosts([]);
    }
  };

  /**
   * Format post time
   */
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

  /**
   * Fetch unread notification count
   */
  const fetchUnreadNotificationCount = async () => {
    try {
      const response = await notificationService.getNotifications({
        page: 1,
        limit: 1, // Just need the count, not the actual notifications
      });
      setUnreadNotificationCount(response.unreadCount);
    } catch (error: any) {
      console.error('[HomeScreen] Error loading notification count:', error);
      setUnreadNotificationCount(0);
    }
  };

  /**
   * Fetch pregnancy stats for pregnant user
   */
  const fetchPregnancyStats = async () => {
    try {
      const stats = await motherService.getPregnancyStats();

      if (stats === null) {
        console.log('[HomeScreen] Pregnancy info not set yet');
        setPregnancyStats(null);
      } else {
        setPregnancyStats(stats);
        setCurrentWeek(stats.stats.currentWeek); // Set current week from API
        // Không set selectedWeek - để nó là null (không chọn tuần nào)
        console.log('[HomeScreen] Pregnancy stats loaded:', stats);
      }
    } catch (error: any) {
      console.error('[HomeScreen] Error loading pregnancy stats:', error);
      setPregnancyStats(null);
      if (!error.message?.includes('not set')) {
        Alert.alert('Lỗi', 'Không thể tải thông tin thai kỳ. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Fetch pregnancy stats from linked mother for family user
   */
  const fetchFamilyPregnancyStats = async () => {
    try {
      const relationships = await familyService.getRelationships();
      
      if (relationships.length === 0) {
        // Chưa có relationship
        console.log('[HomeScreen] No relationships found');
        setHasRelationship(false);
        setPregnancyStats(null);
        setIsLoading(false);
        return;
      }

      // Lấy relationship đầu tiên (có thể có nhiều mẹ bầu)
      const relationship = relationships[0];
      const motherInfo = relationship.motherId;

      if (!motherInfo || !motherInfo.pregnancyInfo) {
        // Mẹ bầu chưa thiết lập thông tin thai kỳ
        console.log('[HomeScreen] Mother has no pregnancy info');
        setHasRelationship(true);
        setPregnancyStats(null);
        setIsLoading(false);
        return;
      }

      // Convert to PregnancyStats format
      const stats: PregnancyStats = {
        pregnancyInfo: {
          dueDate: motherInfo.pregnancyInfo.dueDate,
          conceptionDate: motherInfo.pregnancyInfo.conceptionDate || '',
          currentWeek: motherInfo.pregnancyInfo.currentWeek,
          daysRemaining: motherInfo.pregnancyInfo.daysRemaining,
          lastUpdated: motherInfo.pregnancyInfo.lastUpdated,
        },
        stats: {
          currentWeek: motherInfo.pregnancyInfo.currentWeek,
          daysRemaining: motherInfo.pregnancyInfo.daysRemaining,
          trimester: motherInfo.pregnancyInfo.currentWeek <= 12 ? 1 : motherInfo.pregnancyInfo.currentWeek <= 26 ? 2 : 3,
          percentComplete: Math.round((motherInfo.pregnancyInfo.currentWeek / 40) * 100),
        },
      };

      setHasRelationship(true);
      setPregnancyStats(stats);
      setCurrentWeek(stats.stats.currentWeek); // Set current week from API
      // Không set selectedWeek - để nó là null (không chọn tuần nào)
      console.log('[HomeScreen] Family pregnancy stats loaded:', stats);
    } catch (error: any) {
      console.error('[HomeScreen] Error loading family pregnancy stats:', error);
      setHasRelationship(false);
      setPregnancyStats(null);
      Alert.alert('Lỗi', 'Không thể tải thông tin thai kỳ của mẹ bầu.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle notification press
  const handleNotificationPress = useCallback(() => {
    router.push('/notifications');
  }, []);

  // Handle countdown press
  const handleCountdownPress = useCallback(() => {
    if (!pregnancyStats) {
      Alert.alert(
        'Chưa có thông tin thai kỳ',
        'Vui lòng cập nhật thông tin ngày dự sinh để xem đếm ngược.',
        [
          { text: 'Để sau', style: 'cancel' },
          {
            text: 'Cập nhật ngay',
            onPress: () => router.push('/pregnancy-info')
          }
        ]
      );
      return;
    }

    // Validate và giới hạn daysRemaining (max 280 ngày - 9 tháng 10 ngày)
    const rawDaysRemaining = pregnancyStats.stats.daysRemaining;
    const daysRemaining = Math.max(0, Math.min(280, rawDaysRemaining));
    
    const { currentWeek, trimester, percentComplete } = pregnancyStats.stats;
    const dueDate = new Date(pregnancyStats.pregnancyInfo.dueDate).toLocaleDateString('vi-VN');

    Alert.alert(
      '⏰ Đếm ngược ngày sinh',
      `📅 Ngày dự sinh: ${dueDate}\n\n` +
      `⏳ Còn lại: ${daysRemaining} ngày\n` +
      `📊 Tuần thai: Tuần ${currentWeek}\n` +
      `🔢 Tam cá nguyệt: ${trimester}\n` +
      `📈 Tiến độ: ${percentComplete}%\n\n` +
      `Chúc mẹ và bé luôn khỏe mạnh! 💕`,
      [{ text: 'Đóng' }]
    );
  }, [pregnancyStats]);

  // Handle share input press
  const handleShareInputPress = useCallback(() => {
    router.push('/create-post');
  }, []);

  // Tính toán dữ liệu hiển thị dựa trên tuần được chọn hoặc tuần hiện tại
  const displayWeek = selectedWeek ?? currentWeek;
  
  const weekDisplayData = useMemo(() => {
    if (!pregnancyStats) {
      return {
        week: displayWeek,
        dateRange: '',
        weight: '1-2 g',
        length: '< 1 cm',
        currentDay: 6,
        description: 'Vui lòng cập nhật ngày dự sinh để xem thông tin chi tiết.',
      };
    }

    const dueDate = pregnancyStats.pregnancyInfo.dueDate;
    const weekData = getWeekData(displayWeek);
    const { startDate, endDate } = getWeekDateRange(displayWeek, dueDate);
    const dateRange = formatWeekDateRange(startDate, endDate);
    
    // Tính currentDay chỉ khi đang ở tuần hiện tại
    const currentDay = displayWeek === currentWeek 
      ? calculateCurrentDayInWeek(dueDate, currentWeek)
      : 1; // Mặc định là ngày 1 nếu không phải tuần hiện tại

    return {
      week: displayWeek,
      dateRange,
      weight: weekData?.weight ?? '1-2 g',
      length: weekData?.length ?? '< 1 cm',
      currentDay,
      description: weekData?.description ?? 'Thông tin đang cập nhật...',
    };
  }, [displayWeek, currentWeek, pregnancyStats]);

  // Handle week change
  const handleWeekChange = useCallback((weekNumber: number) => {
    // Toggle: nếu click vào tuần đã chọn hoặc tuần hiện tại, bỏ chọn (set null)
    const displayWeek = selectedWeek ?? currentWeek;
    if (displayWeek === weekNumber) {
      setSelectedWeek(null);
      console.log('Deselected week:', weekNumber);
    } else {
      setSelectedWeek(weekNumber);
      console.log('Changed to week:', weekNumber);
    }
  }, [selectedWeek, currentWeek]);

  // Handle quick action press
  const handleActionPress = useCallback((actionId: string) => {
    console.log('Action pressed:', actionId);

    // Pregnancy book action - navigate to pregnancy diary
    if (actionId === 'pregnancy-book') {
      router.push('/pregnancy-diary');
      return;
    }

    // Family action - show alert for now
    if (actionId === 'family') {
      Alert.alert('Gia đình', 'Chức năng gia đình sẽ được phát triển sau');
      return;
    }

    // Other actions - show alert for now
    Alert.alert('Hành động', `Bạn đã chọn: ${actionId}`);
  }, []);

  // Handle post like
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
      } else {
        await PostService.likePost(postId);
      }
      console.log('[HomeScreen] Like updated successfully');
    } catch (error: any) {
      console.error('[HomeScreen] Like error:', error);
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
      Alert.alert('Lỗi', 'Không thể cập nhật yêu thích');
    }
  }, [posts]);

  // Handle post comment - toggle inline comment section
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

  // Handle post share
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
      Alert.alert('Thành công', 'Đã chia sẻ bài viết');
    } catch (error: any) {
      console.error('[HomeScreen] Share error:', error);
      Alert.alert('Lỗi', 'Không thể chia sẻ bài viết');
    }
  }, []);

  // Handle post more options (3 dots menu)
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
      console.log('[HomeScreen] Đang xóa bài viết:', selectedPost.id);
      await PostService.deletePost(selectedPost.id);
      
      // Xóa khỏi UI ngay lập tức
      setPosts(prev => prev.filter(p => p.id !== selectedPost.id));
      
      showAlert('Thành công', 'Đã xóa bài viết', undefined, 'success');
      console.log('[HomeScreen] Xóa bài viết thành công');
    } catch (error: any) {
      console.error('[HomeScreen] Lỗi xóa bài viết:', error);
      showAlert('Lỗi', 'Không thể xóa bài viết. Vui lòng thử lại.', undefined, 'error');
    }
  }, [selectedPost]);

  // Handle report post
  const handleReportPost = useCallback(() => {
    if (!selectedPost) return;
    setReportModalVisible(true);
  }, [selectedPost]);

  const submitReport = async (reason: string, details?: string) => {
    if (!selectedPost) return;
    
    try {
      console.log('[HomeScreen] Đang báo cáo bài viết:', selectedPost.id, 'lý do:', reason);
      await PostService.reportPost(selectedPost.id, reason, details);
      
      showAlert('Đã báo cáo', 'Cảm ơn bạn đã báo cáo. Chúng tôi sẽ xem xét sớm.', undefined, 'success');
      
      // Ẩn bài viết khỏi feed
      setPosts(prev => prev.filter(p => p.id !== selectedPost.id));
      console.log('[HomeScreen] Đã báo cáo và ẩn bài viết');
    } catch (error: any) {
      console.error('[HomeScreen] Lỗi báo cáo:', error);
      showAlert('Lỗi', 'Không thể gửi báo cáo. Vui lòng thử lại.', undefined, 'error');
      throw error;
    }
  };

  // Handle hide post
  const handleHidePost = useCallback(async () => {
    if (!selectedPost) return;
    
    try {
      console.log('[HomeScreen] Đang ẩn bài viết:', selectedPost.id);
      await PostService.hidePost(selectedPost.id);
      
      // Xóa khỏi UI
      setPosts(prev => prev.filter(p => p.id !== selectedPost.id));
      
      showAlert('Đã ẩn', 'Bài viết đã được ẩn khỏi bảng tin', undefined, 'info');
      console.log('[HomeScreen] Đã ẩn bài viết');
    } catch (error: any) {
      console.error('[HomeScreen] Lỗi ẩn bài viết:', error);
      showAlert('Lỗi', 'Không thể ẩn bài viết', undefined, 'error');
    }
  }, [selectedPost]);

  // Handle save/unsave post
  const handleSavePost = useCallback(async () => {
    if (!selectedPost) return;
    
    try {
      const isCurrentlySaved = selectedPost.isBookmarked;
      
      if (isCurrentlySaved) {
        console.log('[HomeScreen] Đang bỏ lưu bài viết:', selectedPost.id);
        await PostService.unsavePost(selectedPost.id);
        showAlert('', 'Đã bỏ lưu bài viết', undefined, 'info');
      } else {
        console.log('[HomeScreen] Đang lưu bài viết:', selectedPost.id);
        await PostService.savePost(selectedPost.id);
        showAlert('', 'Đã lưu bài viết', undefined, 'success');
      }
      
      // Cập nhật state local
      setPosts(prev => prev.map(p =>
        p.id === selectedPost.id
          ? { ...p, isBookmarked: !p.isBookmarked }
          : p
      ));
      
      console.log('[HomeScreen] Đã toggle trạng thái lưu bài viết');
    } catch (error: any) {
      console.error('[HomeScreen] Lỗi lưu bài viết:', error);
      showAlert('Lỗi', 'Không thể lưu bài viết', undefined, 'error');
    }
  }, [selectedPost]);



  // Handle edit post - Open edit modal
  const handleEditPost = useCallback(() => {
    if (!selectedPost) return;
    setPostToEdit(selectedPost);
    setEditModalVisible(true);
    console.log('[HomeScreen] Opening edit modal for post:', selectedPost.id);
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
      console.log('[HomeScreen] Saving edited post:', postToEdit.id, data);
      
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
      console.log('[HomeScreen] Post updated successfully');
    } catch (error: any) {
      console.error('[HomeScreen] Error saving edit:', error);
      throw error; // Let EditPostModal handle the error display
    }
  }, [postToEdit]);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Reload user info (including avatar)
      try {
        const user = await authService.getCurrentUser();
        setUserAvatar(user.avatar || null);
        console.log('[HomeScreen] User avatar refreshed:', user.avatar);
      } catch (error) {
        console.error('[HomeScreen] Failed to reload user info:', error);
      }
      
      // Reload posts
      await fetchPosts();
      console.log('[HomeScreen] Posts refreshed');
    } catch (error) {
      console.error('[HomeScreen] Refresh error:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Fixed positions for week labels (hardcoded to prevent recalculation)
  // Adjusted for text centering: subtract half of text width
  const WEEK_LABEL_LEFT_POSITION = 132; // "hiện tại" label position (160 - 28)
  const WEEK_LABEL_CENTER_POSITION = 208; // "tuần" label position (224 - 16)

  const responsiveStyles = {
    weekNavigationContainer: {
      position: 'absolute' as const,
      top: 327,
      left: 0,
      right: 0,
      zIndex: 20,
    },
    weekLabel: {
      position: 'absolute' as const,
      left: 0,
      top: 0,
      fontFamily: 'Inter',
      fontWeight: '500' as const,
      fontSize: 17,
      lineHeight: 21,
      color: HomeColors.primary,
      zIndex: 30,
    },
    weekLabelCenter: {
      top: 383,
      left: WEEK_LABEL_CENTER_POSITION,
      textAlign: 'center' as const,
      zIndex: 31,
    },
    weekLabelLeft: {
      top: 383,
      left: WEEK_LABEL_LEFT_POSITION,
      textAlign: 'center' as const,
      zIndex: 30,
    },
    weekLabelDate: {
      position: 'absolute' as const,
      fontFamily: 'Inter',
      fontWeight: '500' as const,
      fontSize: 17,
      lineHeight: 21,
      color: HomeColors.primary,
      textAlign: 'center' as const,
      zIndex: 20,
    },
  };

  // Show loading indicator while fetching data
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={HomeColors.primary} />
        <RNText style={styles.loadingText}>Đang tải thông tin...</RNText>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={true}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[HomeColors.primary]}
            tintColor={HomeColors.primary}
          />
        }
      >
        {/* Header */}
        {/* Header with Week Navigation overlay */}
        <View>
          <HomeHeader
            onNotificationPress={handleNotificationPress}
            onCountdownPress={handleCountdownPress}
            notificationCount={unreadNotificationCount}
            countdownDays={Math.max(0, Math.min(280, pregnancyStats?.stats.daysRemaining ?? 0))}
            weight={weekDisplayData.weight}
            length={weekDisplayData.length}
          />

          {/* Week Navigation - Positioned at y: 318 */}
          <View
            style={responsiveStyles.weekNavigationContainer}
          >
            <WeekNavigator
              currentWeek={pregnancyStats?.stats.currentWeek ?? currentWeek}
              selectedWeek={selectedWeek ?? undefined}
              onWeekChange={handleWeekChange}
            />
          </View>

          {/* Week Navigation Labels - Always render with fixed position */}
          <>
            {weekDisplayData.dateRange && (
              <RNText style={[responsiveStyles.weekLabelDate, {
                top: 302,
                alignSelf: 'center'
              }]}>
                {weekDisplayData.dateRange}
              </RNText>
            )}
            {/* Chữ "hiện tại" ở bên trái - Fixed position */}
            <RNText style={[responsiveStyles.weekLabel, responsiveStyles.weekLabelLeft]}>
              hiện tại
            </RNText>

            {/* Chữ "tuần" ở giữa - Fixed position */}
            <RNText style={[responsiveStyles.weekLabel, responsiveStyles.weekLabelCenter]}>
              tuần
            </RNText>
          </>
        </View>

        {/* Pregnancy Info Card - Positioned at y: 412, overlaps with header */}
        <View style={styles.pregnancyInfoContainer}>
          {pregnancyStats ? (
            <PregnancyInfoCard
              currentWeek={displayWeek}
              currentDay={weekDisplayData.currentDay}
              dueDate={new Date(pregnancyStats.pregnancyInfo.dueDate).toLocaleDateString('vi-VN')}
              weight={weekDisplayData.weight}
              length={weekDisplayData.length}
              message={weekDisplayData.description}
            />
          ) : (
            <View style={styles.noPregnancyInfoCard}>
              {userRole === 'family' ? (
                // Family user - check relationship status
                <>
                  {hasRelationship ? (
                    // Has relationship but mother hasn't set pregnancy info
                    <>
                      <RNText style={styles.noPregnancyInfoTitle}>Mẹ bầu chưa thiết lập</RNText>
                      <RNText style={styles.noPregnancyInfoText}>
                        Mẹ bầu chưa cập nhật thông tin thai kỳ. Vui lòng nhắc mẹ thiết lập ngày dự sinh.
                      </RNText>
                      <TouchableOpacity
                        style={styles.setupButton}
                        onPress={() => router.push('/family-phone')}
                        activeOpacity={0.8}
                      >
                        <RNText style={styles.setupButtonText}>
                          Liên kết ngay
                        </RNText>
                      </TouchableOpacity>
                    </>
                  ) : (
                    // No relationship
                    <>
                      <RNText style={styles.noPregnancyInfoTitle}>Chưa liên kết với mẹ bầu</RNText>
                      <RNText style={styles.noPregnancyInfoText}>
                        Vui lòng tìm và kết nối với tài khoản mẹ bầu để theo dõi thông tin thai kỳ
                      </RNText>
                      <TouchableOpacity
                        style={styles.setupButton}
                        onPress={() => router.push('/family-phone')}
                        activeOpacity={0.8}
                      >
                        <RNText style={styles.setupButtonText}>
                          Liên kết ngay
                        </RNText>
                      </TouchableOpacity>
                    </>
                  )}
                </>
              ) : (
                // Pregnant user
                <>
                  <RNText style={styles.noPregnancyInfoTitle}>Chưa có thông tin thai kỳ</RNText>
                  <RNText style={styles.noPregnancyInfoText}>
                    Vui lòng cập nhật thông tin ngày dự sinh để theo dõi thai kỳ
                  </RNText>
                  <TouchableOpacity
                    style={styles.setupButton}
                    onPress={() => router.push('/pregnancy-info')}
                    activeOpacity={0.8}
                  >
                    <RNText style={styles.setupButtonText}>
                      Thiết lập ngay
                    </RNText>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </View>

        {/* Quick Actions - Positioned at y: 608 */}
        <QuickActionsGrid onActionPress={handleActionPress} />

        {/* Community Feed Title */}
        <View style={styles.communityTitleContainer}>
          <RNText style={styles.communityTitle}>Tin tức cộng đồng</RNText>
        </View>

        {/* Share Input Box - Below Community Title */}
        <View style={styles.shareInputContainer}>
          <ShareInputBox avatarUrl={userAvatar || undefined} onPress={handleShareInputPress} />
        </View>

        {/* Divider between Share Input and Community Feed */}
        <View style={styles.divider} />

        {/* Community Feed */}
        <CommunitySection
          posts={posts}
          onLike={handleLike}
          onComment={handleComment}
          onShare={handleShare}
          onMore={handleMore}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      </ScrollView>

      {/* Post Options Modal */}
      <PostOptionsModal
        visible={optionsVisible}
        onClose={() => {
          setOptionsVisible(false);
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

      {/* Post Report Modal */}
      <PostReportModal
        visible={reportModalVisible}
        postId={selectedPost?.id || ''}
        onClose={() => {
          setReportModalVisible(false);
          setSelectedPost(null);
        }}
        onSubmit={submitReport}
      />
    </>
  );
};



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
    gap: scaleSize(16),
  },
  loadingText: {
    fontSize: scaleSize(16),
    fontWeight: '500',
    color: HomeColors.neutralMain,
  },

  pregnancyInfoContainer: {
    paddingHorizontal: scaleSize(16),
    marginTop: scaleSize(-120), // Overlap with header (y: 412 vs header height: 532)
    marginBottom: scaleSize(24),
  },
  communityTitleContainer: {
    paddingHorizontal: scaleSize(17),
    marginTop: scaleSize(16),
    marginBottom: scaleSize(16),
  },
  communityTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(18), // Tăng từ 16 lên 18
    lineHeight: scaleSize(27), // Tăng line height tương ứng
    letterSpacing: 0.15,
    color: HomeColors.black,
  },
  shareInputContainer: {
    paddingHorizontal: scaleSize(16),
    marginBottom: scaleSize(20), // Giảm từ 16 xuống 8
  },
  divider: {
    width: '100%',
    height: scaleSize(4),
    backgroundColor: HomeColors.neutralN01,
    marginBottom: scaleSize(4), // Thêm margin bottom nhỏ
  },
  noPregnancyInfoCard: {
    backgroundColor: HomeColors.white,
    borderRadius: scaleSize(16),
    padding: scaleSize(24),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: scaleSize(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: scaleSize(8),
    elevation: 3,
    minHeight: scaleSize(200),
  },
  noPregnancyInfoTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(18),
    lineHeight: scaleSize(24),
    color: HomeColors.black,
    marginBottom: scaleSize(12),
    textAlign: 'center',
  },
  noPregnancyInfoText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: HomeColors.neutralMain,
    marginBottom: scaleSize(24),
    textAlign: 'center',
  },
  setupButton: {
    backgroundColor: HomeColors.primary,
    borderRadius: scaleSize(8),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(24),
  },
  setupButtonText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(24),
    color: HomeColors.white,
    textAlign: 'center',
  },
});

