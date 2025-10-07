/**
 * Home Screen Component
 * Màn hình Home chính với tất cả sections
 */

import { HomeColors, scaleSize } from '@/constants/home';
import { mockPosts } from '@/data/mockPosts';
import type { CommunityPost } from '@/types/home';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Text as RNText, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { CommunitySection } from './CommunityFeed/CommunitySection';
import { HomeHeader } from './Header/HomeHeader';
import { PregnancyInfoCard } from './PregnancyInfo/PregnancyInfoCard';
import { QuickActionsGrid } from './QuickActions/QuickActionsGrid';
import { ShareInputBox } from './ShareInput/ShareInputBox';
import { WeekNavigator } from './WeekNavigation/WeekNavigator';

export const HomeScreen: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(2);
  const [posts, setPosts] = useState<CommunityPost[]>(mockPosts);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Handle notification press
  const handleNotificationPress = useCallback(() => {
    router.push('/notifications');
  }, []);

  // Handle countdown press
  const handleCountdownPress = useCallback(() => {
    Alert.alert('Đếm ngược', 'Xem thông tin đếm ngược ngày sinh');
  }, []);

  // Handle share input press
  const handleShareInputPress = useCallback(() => {
    router.push('/create-post');
  }, []);

  // Handle week change
  const handleWeekChange = useCallback((weekNumber: number) => {
    setCurrentWeek(weekNumber);
    console.log('Changed to week:', weekNumber);
  }, []);

  // Handle quick action press
  const handleActionPress = useCallback((actionId: string) => {
    console.log('Action pressed:', actionId);
    Alert.alert('Hành động', `Bạn đã chọn: ${actionId}`);
  }, []);

  // Handle post like
  const handleLike = useCallback((postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  }, []);

  // Handle post comment
  const handleComment = useCallback((postId: string) => {
    console.log('Comment on post:', postId);
  }, []);

  // Handle post share
  const handleShare = useCallback((postId: string) => {
    Alert.alert('Chia sẻ', 'Chức năng chia sẻ bài viết');
  }, []);

  // Handle post more options
  const handleMore = useCallback((postId: string) => {
    Alert.alert('Tùy chọn', 'Hiển thị thêm tùy chọn');
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setIsRefreshing(false);
      Alert.alert('Làm mới', 'Đã cập nhật dữ liệu mới');
    }, 1500);
  }, []);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Header */}
        {/* Header with Week Navigation overlay */}
        <View>
          <HomeHeader
            onNotificationPress={handleNotificationPress}
            onCountdownPress={handleCountdownPress}
            notificationCount={8}
            countdownDays={156}
            weight="1-2 g"
            length="< 1 cm"
          />

          {/* Week Navigation - Positioned at y: 318 */}
          <View style={styles.weekNavigationContainer}>
            <WeekNavigator
              currentWeek={currentWeek}
              onWeekChange={handleWeekChange}
            />
          </View>

          {/* Week Navigation Labels */}
          <RNText style={[styles.weekLabelDate, { top: scaleSize(293), left: scaleSize(143) }]}>
            29 thg 9 - 5 thg 10
          </RNText>
          <RNText style={[styles.weekLabel, { top: scaleSize(370), left: scaleSize(118) }]}>
            hiện tại
          </RNText>
          <RNText style={[styles.weekLabel, { top: scaleSize(370), left: scaleSize(187) }]}>
            tuần
          </RNText>
        </View>

        {/* Pregnancy Info Card - Positioned at y: 412, overlaps with header */}
        <View style={styles.pregnancyInfoContainer}>
          <PregnancyInfoCard
            currentWeek={1}
            currentDay={6}
            dueDate="01/05/2026"
            weight="1-2 g"
            length="< 1 cm"
            message="Mẹ ơi, tuần thứ 4 là thời điểm phôi thai hình thành nên nhớ kiêng cữ một số đồ ăn thức uống đấy."
          />
        </View>

        {/* Quick Actions - Positioned at y: 608 */}
        <QuickActionsGrid onActionPress={handleActionPress} />

        {/* Community Feed Title */}
        <View style={styles.communityTitleContainer}>
          <RNText style={styles.communityTitle}>Tin tức cộng đồng</RNText>
        </View>

        {/* Share Input Box - Below Community Title */}
        <View style={styles.shareInputContainer}>
          <ShareInputBox onPress={handleShareInputPress} />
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
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HomeColors.white,
  },
  weekNavigationContainer: {
    position: 'absolute',
    top: scaleSize(318),
    left: scaleSize(100), // Di chuyển sang trái hơn nữa
    right: 0,
    zIndex: 20,
  },
  weekLabel: {
    position: 'absolute',
    fontFamily: 'Inter',
    fontWeight: '500',
    fontSize: scaleSize(12),
    lineHeight: scaleSize(16),
    color: HomeColors.primary,
    textAlign: 'center',
    zIndex: 20,
  },
  weekLabelDate: {
    position: 'absolute',
    fontFamily: 'Inter',
    fontWeight: '500',
    fontSize: scaleSize(14), // Phóng to
    lineHeight: scaleSize(18),
    color: HomeColors.primary,
    textAlign: 'center',
    zIndex: 20,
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
});

