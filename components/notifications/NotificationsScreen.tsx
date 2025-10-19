/**
 * NotificationsScreen Component
 * Màn hình hiển thị danh sách thông báo
 */

import { NotificationColors } from '@/constants/notifications';
import { scaleSize } from '@/constants/signup';
import { familyService, notificationService, type NotificationData } from '@/services';
import type { Notification, NotificationFilter, NotificationStatus, NotificationType } from '@/types/notification';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { NotificationHeader } from './NotificationHeader';
import { NotificationItem } from './NotificationItem';

interface NotificationsScreenState {
  notifications: Notification[];
  filteredNotifications: Notification[];
  activeFilter: NotificationFilter['type'];
  searchQuery: string;
  refreshing: boolean;
  isLoading: boolean;
  unreadCount: number;
}

export class NotificationsScreen extends Component<{}, NotificationsScreenState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      notifications: [],
      filteredNotifications: [],
      activeFilter: 'all',
      searchQuery: '',
      refreshing: false,
      isLoading: true,
      unreadCount: 0,
    };
  }

  componentDidMount() {
    this.loadNotifications();
  }

  /**
   * Map backend notification data to frontend format
   */
  mapNotificationData = (data: NotificationData): Notification => {
    // Map type
    let type: NotificationType = 'system';
    if (data.type === 'family_request' || data.type === 'family_accepted' || data.type === 'family_rejected') {
      type = 'connection';
    }

    // Map status
    let status: NotificationStatus = data.isRead ? 'read' : 'unread';
    let canRespond = false;
    
    if (data.type === 'family_request') {
      status = 'pending';
      canRespond = true;
    } else if (data.type === 'family_accepted') {
      status = 'accepted';
    } else if (data.type === 'family_rejected') {
      status = 'rejected';
    }

    return {
      id: data._id,
      user: {
        id: data.senderId?._id || '',
        name: data.senderId?.name || 'Hệ thống',
        phone: '', // Phone not provided by backend
        avatar: data.senderId?.avatar,
      },
      message: data.content,
      timestamp: new Date(data.createdAt),
      isRead: data.isRead,
      type,
      status,
      canRespond,
      targetId: data.targetId, // Relationship ID for accept/reject
    };
  };

  /**
   * Get time ago string
   */
  getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} phút trước`;
    } else if (diffHours < 24) {
      return `${diffHours} giờ trước`;
    } else {
      return `${diffDays} ngày trước`;
    }
  };

  /**
   * Load notifications from API
   */
  loadNotifications = async () => {
    try {
      this.setState({ isLoading: true });
      
      const response = await notificationService.getNotifications({
        page: 1,
        limit: 50,
      });

      const mappedNotifications = response.notifications.map(this.mapNotificationData);

      this.setState({
        notifications: mappedNotifications,
        unreadCount: response.unreadCount,
        isLoading: false,
      }, this.applyFilters);
    } catch (error: any) {
      console.error('[Notifications] Load error:', error);
      this.setState({ isLoading: false });
      Alert.alert('Lỗi', error.message || 'Không thể tải thông báo');
    }
  };

  applyFilters = () => {
    const { notifications, activeFilter, searchQuery } = this.state;
    let filtered = [...notifications];

    // Filter by type
    if (activeFilter === 'connection') {
      filtered = filtered.filter((n) => n.type === 'connection');
    } else if (activeFilter === 'system') {
      filtered = filtered.filter((n) => n.type === 'system');
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.user.name.toLowerCase().includes(query) ||
          n.user.phone.includes(query) ||
          n.message.toLowerCase().includes(query)
      );
    }

    this.setState({ filteredNotifications: filtered });
  };

  handleFilterChange = (filter: NotificationFilter['type']) => {
    this.setState({ activeFilter: filter }, this.applyFilters);
  };

  handleSearch = (text: string) => {
    this.setState({ searchQuery: text }, this.applyFilters);
  };

  handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      
      const { notifications } = this.state;
      const updatedNotifications = notifications.map((n) => ({ ...n, isRead: true }));
      this.setState({ 
        notifications: updatedNotifications,
        unreadCount: 0,
      }, this.applyFilters);
      
      Alert.alert('Thành công', 'Đã đánh dấu tất cả thông báo là đã đọc');
    } catch (error: any) {
      console.error('[Notifications] Mark all read error:', error);
      Alert.alert('Lỗi', error.message || 'Không thể đánh dấu đã đọc');
    }
  };

  handleAccept = async (id: string) => {
    try {
      // Find the notification to get the relationship ID
      const notification = this.state.notifications.find(n => n.id === id);
      if (!notification) {
        Alert.alert('Lỗi', 'Không tìm thấy thông báo');
        return;
      }

      if (!notification.targetId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin liên kết');
        return;
      }

      // Check if already responded
      if (!notification.canRespond || notification.status !== 'pending') {
        Alert.alert('Thông báo', 'Yêu cầu này đã được xử lý');
        return;
      }

      // Disable buttons immediately to prevent double-click
      const { notifications } = this.state;
      const updatedNotifications = notifications.map((n) =>
        n.id === id ? { ...n, canRespond: false } : n
      );
      this.setState({ notifications: updatedNotifications }, this.applyFilters);

      // Call API to accept request using relationship ID
      await familyService.respondRequest(notification.targetId, 'accepted');

      // Mark notification as read
      await notificationService.markAsRead(id);

      // Reload notifications from server to get updated data
      await this.loadNotifications();
      
      Alert.alert('Thành công', 'Đã chấp nhận yêu cầu kết nối');
    } catch (error: any) {
      console.error('[Notifications] Accept error:', error);
      
      // Reload to get correct state from server
      await this.loadNotifications();
      
      Alert.alert('Lỗi', error.message || 'Không thể chấp nhận yêu cầu. Vui lòng thử lại.');
    }
  };

  handleReject = async (id: string) => {
    try {
      // Find the notification to get the relationship ID
      const notification = this.state.notifications.find(n => n.id === id);
      if (!notification) {
        Alert.alert('Lỗi', 'Không tìm thấy thông báo');
        return;
      }

      if (!notification.targetId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin liên kết');
        return;
      }

      // Check if already responded
      if (!notification.canRespond || notification.status !== 'pending') {
        Alert.alert('Thông báo', 'Yêu cầu này đã được xử lý');
        return;
      }

      // Disable buttons immediately to prevent double-click
      const { notifications } = this.state;
      const updatedNotifications = notifications.map((n) =>
        n.id === id ? { ...n, canRespond: false } : n
      );
      this.setState({ notifications: updatedNotifications }, this.applyFilters);

      // Call API to reject request using relationship ID
      await familyService.respondRequest(notification.targetId, 'rejected');

      // Mark notification as read
      await notificationService.markAsRead(id);

      // Reload notifications from server to get updated data
      await this.loadNotifications();
      
      Alert.alert('Thành công', 'Đã từ chối yêu cầu kết nối');
    } catch (error: any) {
      console.error('[Notifications] Reject error:', error);
      
      // Reload to get correct state from server
      await this.loadNotifications();
      
      Alert.alert('Lỗi', error.message || 'Không thể từ chối yêu cầu. Vui lòng thử lại.');
    }
  };

  handleNotificationPress = async (id: string) => {
    try {
      const { notifications } = this.state;
      const notification = notifications.find(n => n.id === id);

      if (!notification) return;

      // Mark as read
      const updatedNotifications = notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      this.setState({ notifications: updatedNotifications }, this.applyFilters);

      // Mark as read on server
      await notificationService.markAsRead(id);
    } catch (error: any) {
      console.error('[Notifications] Press error:', error);
    }
  };

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadNotifications();
    this.setState({ refreshing: false });
  };

  renderFilterButton = (
    label: string,
    filter: NotificationFilter['type'],
    isActive: boolean
  ) => {
    if (isActive) {
      return (
        <LinearGradient
          colors={NotificationColors.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.filterButtonActive}>
          <Text style={styles.filterTextActive}>{label}</Text>
        </LinearGradient>
      );
    }

    return (
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => this.handleFilterChange(filter)}>
        <Text style={styles.filterText}>{label}</Text>
      </TouchableOpacity>
    );
  };

  renderHeader = () => {
    const { activeFilter, searchQuery } = this.state;

    return (
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={['rgba(255, 217, 204, 1)', 'rgba(255, 255, 255, 1)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradientBackground}
        />

        <NotificationHeader onMarkAllRead={this.handleMarkAllRead} />

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={activeFilter === 'all' ? undefined : styles.filterButton}
            onPress={() => this.handleFilterChange('all')}>
            {activeFilter === 'all' ? (
              <LinearGradient
                colors={NotificationColors.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.filterButtonActive}>
                <Text style={styles.filterTextActive}>Tất cả</Text>
              </LinearGradient>
            ) : (
              <Text style={styles.filterText}>Tất cả</Text>
            )}
          </TouchableOpacity>
          {this.renderFilterButton('Kết nối', 'connection', activeFilter === 'connection')}
          {this.renderFilterButton('Hệ thống', 'system', activeFilter === 'system')}
        </View>

        {/* Search and Sort */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons
              name="search"
              size={scaleSize(24)}
              color={NotificationColors.neutral}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm..."
              placeholderTextColor={NotificationColors.neutral}
              value={searchQuery}
              onChangeText={this.handleSearch}
            />
          </View>

          <TouchableOpacity style={styles.sortButton}>
            <Ionicons
              name="filter"
              size={scaleSize(24)}
              color={NotificationColors.neutral}
            />
            <Text style={styles.sortText}>Lọc</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  renderEmptyState = () => {
    const { isLoading } = this.state;
    
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={NotificationColors.primary} />
          <Text style={styles.emptyText}>Đang tải...</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="notifications-off-outline"
          size={scaleSize(64)}
          color={NotificationColors.neutral}
        />
        <Text style={styles.emptyText}>Không có thông báo nào</Text>
      </View>
    );
  };

  render() {
    const { filteredNotifications, refreshing, isLoading } = this.state;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NotificationItem
              notification={item}
              onAccept={this.handleAccept}
              onReject={this.handleReject}
              onPress={this.handleNotificationPress}
            />
          )}
          ListHeaderComponent={this.renderHeader()}
          ListEmptyComponent={this.renderEmptyState()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={this.handleRefresh}
              colors={[NotificationColors.primary]}
              tintColor={NotificationColors.primary}
            />
          }
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: NotificationColors.white,
  },
  headerContainer: {
    position: 'relative',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    marginTop: scaleSize(16),
  },
  filterButton: {
    paddingVertical: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    backgroundColor: NotificationColors.neutralLight,
    borderRadius: scaleSize(100),
  },
  filterButtonActive: {
    paddingVertical: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    borderRadius: scaleSize(100),
  },
  filterText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(24),
    color: NotificationColors.neutral,
  },
  filterTextActive: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(24),
    color: NotificationColors.white,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    marginTop: scaleSize(16),
    marginBottom: scaleSize(16),
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
    paddingHorizontal: scaleSize(8),
    paddingVertical: scaleSize(8),
    backgroundColor: NotificationColors.neutralLight,
    borderRadius: scaleSize(4),
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: NotificationColors.black,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(8),
    backgroundColor: NotificationColors.neutralLight,
    borderRadius: scaleSize(4),
  },
  sortText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: NotificationColors.neutral,
  },
  listContent: {
    paddingBottom: scaleSize(24),
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scaleSize(64),
  },
  emptyText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(24),
    color: NotificationColors.neutral,
    marginTop: scaleSize(16),
  },
});

