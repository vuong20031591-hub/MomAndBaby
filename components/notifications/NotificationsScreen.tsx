/**
 * NotificationsScreen Component
 * Màn hình hiển thị danh sách thông báo
 */

import { MOCK_NOTIFICATIONS, NotificationColors } from '@/constants/notifications';
import { scaleSize } from '@/constants/signup';
import type { Notification, NotificationFilter } from '@/types/notification';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { Component } from 'react';
import {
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
}

export class NotificationsScreen extends Component<{}, NotificationsScreenState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      notifications: MOCK_NOTIFICATIONS,
      filteredNotifications: MOCK_NOTIFICATIONS,
      activeFilter: 'all',
      searchQuery: '',
      refreshing: false,
    };
  }

  componentDidMount() {
    this.applyFilters();
  }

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

  handleMarkAllRead = () => {
    const { notifications } = this.state;
    const updatedNotifications = notifications.map((n) => ({ ...n, isRead: true }));
    this.setState({ notifications: updatedNotifications }, this.applyFilters);
    Alert.alert('Thành công', 'Đã đánh dấu tất cả thông báo là đã đọc');
  };

  handleAccept = (id: string) => {
    const { notifications } = this.state;
    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, status: 'accepted' as const, canRespond: false, isRead: true } : n
    );
    this.setState({ notifications: updatedNotifications }, this.applyFilters);
    Alert.alert('Thành công', 'Đã chấp nhận yêu cầu kết nối');
  };

  handleReject = (id: string) => {
    const { notifications } = this.state;
    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, status: 'rejected' as const, canRespond: false, isRead: true } : n
    );
    this.setState({ notifications: updatedNotifications }, this.applyFilters);
    Alert.alert('Thành công', 'Đã từ chối yêu cầu kết nối');
  };

  handleNotificationPress = (id: string) => {
    const { notifications } = this.state;
    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, isRead: true } : n
    );
    this.setState({ notifications: updatedNotifications }, this.applyFilters);
  };

  handleRefresh = () => {
    this.setState({ refreshing: true });
    // Simulate API call
    setTimeout(() => {
      this.setState({ refreshing: false });
      Alert.alert('Đã cập nhật', 'Danh sách thông báo đã được làm mới');
    }, 1500);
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
    const { filteredNotifications, refreshing } = this.state;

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

