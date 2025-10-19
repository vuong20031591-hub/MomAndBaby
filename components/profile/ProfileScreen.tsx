/**
 * Profile Screen Component
 * Displays user profile and settings menu
 */

import {
  APP_MENU,
  PERSONAL_MENU,
  POLICY_MENU,
  ProfileColors,
  ProfileDimensions,
  ProfileFontSizes,
  ProfileSpacing,
  ProfileText,
  scaleSize,
} from '@/constants/profile';
import { resetApp } from '@/utils/reset-app';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

/**
 * Menu Item Component
 */
const MenuItem: React.FC<{
  icon: string;
  title: string;
  onPress: () => void;
  hasSubmenu?: boolean;
  isExpanded?: boolean;
}> = ({ icon, title, onPress, hasSubmenu, isExpanded }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <Ionicons name={icon as any} size={24} color={ProfileColors.textPrimary} />
    <Text style={styles.menuItemText}>{title}</Text>
    <Ionicons 
      name={hasSubmenu ? (isExpanded ? "chevron-down" : "chevron-forward") : "chevron-forward"} 
      size={24} 
      color={ProfileColors.textSecondary} 
    />
  </TouchableOpacity>
);

/**
 * Submenu Item Component
 */
const SubMenuItem: React.FC<{
  icon: string;
  title: string;
  onPress: () => void;
}> = ({ icon, title, onPress }) => (
  <TouchableOpacity style={styles.submenuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.submenuIconContainer}>
      <Ionicons name={icon as any} size={20} color={ProfileColors.textSecondary} />
    </View>
    <Text style={styles.submenuItemText}>{title}</Text>
  </TouchableOpacity>
);

/**
 * Section Component
 */
const Section: React.FC<{
  title: string;
  items: any[];
  onItemPress: (id: string, hasSubmenu: boolean) => void;
  onSubmenuItemPress: (route: string) => void;
  expandedMenuId: string | null;
}> = ({ title, items, onItemPress, onSubmenuItemPress, expandedMenuId }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {items.map((item) => (
      <View key={item.id}>
        <MenuItem
          icon={item.icon}
          title={item.title}
          onPress={() => onItemPress(item.id, !!item.submenu)}
          hasSubmenu={!!item.submenu}
          isExpanded={expandedMenuId === item.id}
        />
        {item.submenu && expandedMenuId === item.id && (
          <View style={styles.submenuContainer}>
            {item.submenu.map((subItem: any) => (
              <SubMenuItem
                key={subItem.id}
                icon={subItem.icon}
                title={subItem.title}
                onPress={() => onSubmenuItemPress(subItem.route)}
              />
            ))}
          </View>
        )}
      </View>
    ))}
  </View>
);

interface ProfileScreenState {
  userName: string;
  userAvatar: string | null;
  isLoading: boolean;
  refreshing: boolean;
  expandedMenuId: string | null;
}

/**
 * Profile Screen Component
 */
export class ProfileScreen extends Component<{}, ProfileScreenState> {
  state: ProfileScreenState = {
    userName: ProfileText.defaultName,
    userAvatar: null,
    isLoading: true,
    refreshing: false,
    expandedMenuId: null,
  };

  componentDidMount() {
    this.loadUserInfo();
  }

  loadUserInfo = async () => {
    try {
      const authService = require('@/services/auth.service').default;
      const userInfo = await authService.getCurrentUser();
      this.setState({ 
        userName: userInfo.name || ProfileText.defaultName,
        userAvatar: userInfo.avatar || null,
        isLoading: false 
      });
    } catch (error: any) {
      console.error('[ProfileScreen] Load user error:', error);
      this.setState({ isLoading: false });
    }
  };

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadUserInfo();
    this.setState({ refreshing: false });
  };

  handleMenuItemPress = (itemId: string, hasSubmenu: boolean) => {
    console.log('Menu item pressed:', itemId);

    // If menu has submenu, toggle expand/collapse
    if (hasSubmenu) {
      this.setState(prevState => ({
        expandedMenuId: prevState.expandedMenuId === itemId ? null : itemId,
      }));
      return;
    }

    // Navigate to Personal Info screen
    if (itemId === 'personal-info') {
      router.push('/personal-info' as any);
      return;
    }

    // Navigate to Notifications screen
    if (itemId === 'notification') {
      router.push('/notifications' as any);
      return;
    }

    // TODO: Navigate to other screens
    Alert.alert('Thông báo', `Tính năng "${itemId}" sẽ được phát triển sau`);
  };

  handleNotificationPress = () => {
    console.log('Notification button pressed');
    router.push('/notifications' as any);
  };

  handleSubmenuItemPress = (route: string) => {
    router.push(route as any);
  };

  handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetApp();
              Alert.alert('Thành công', 'Đã đăng xuất thành công');
            } catch (error: any) {
              Alert.alert('❌ Lỗi', error.message || 'Không thể đăng xuất');
            }
          },
        },
      ]
    );
  };

  render() {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header with Gradient */}
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={[ProfileColors.gradientStart, ProfileColors.gradientEnd]}
            style={styles.gradient}
          />
          <View style={styles.headerContent}>
            <Text style={styles.title}>{ProfileText.title}</Text>
            <TouchableOpacity 
              style={styles.notificationButton} 
              onPress={this.handleNotificationPress}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={24} color={ProfileColors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Info */}
        <View style={styles.profileContainer}>
          <View style={styles.avatar}>
            {this.state.userAvatar ? (
              <Image
                source={{ uri: this.state.userAvatar }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <Ionicons name="person" size={60} color={ProfileColors.textSecondary} />
            )}
          </View>
          <Text style={styles.name}>{this.state.userName}</Text>
        </View>

        {/* Menu Sections */}
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={this.handleRefresh}
              colors={[ProfileColors.primary]}
              tintColor={ProfileColors.primary}
            />
          }
        >
          <View style={styles.sectionsContainer}>
            {/* Personal Section */}
            <Section
              title={ProfileText.personalSection}
              items={PERSONAL_MENU}
              onItemPress={this.handleMenuItemPress}
              onSubmenuItemPress={this.handleSubmenuItemPress}
              expandedMenuId={this.state.expandedMenuId}
            />

            {/* App Section */}
            <Section
              title={ProfileText.appSection}
              items={APP_MENU}
              onItemPress={this.handleMenuItemPress}
              onSubmenuItemPress={this.handleSubmenuItemPress}
              expandedMenuId={this.state.expandedMenuId}
            />

            {/* Policy Section */}
            <Section
              title={ProfileText.policySection}
              items={POLICY_MENU}
              onItemPress={this.handleMenuItemPress}
              onSubmenuItemPress={this.handleSubmenuItemPress}
              expandedMenuId={this.state.expandedMenuId}
            />

            {/* Logout Button */}
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={this.handleLogout}
              activeOpacity={0.7}>
              <Ionicons name="log-out-outline" size={24} color={ProfileColors.primary} />
              <Text style={styles.logoutText}>{ProfileText.logout}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }
}

/**
 * Styles
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ProfileColors.background,
  },
  headerContainer: {
    height: scaleSize(ProfileDimensions.gradientHeight),
    position: 'relative',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerContent: {
    position: 'absolute',
    top: scaleSize(ProfileSpacing.headerPaddingTop),
    left: scaleSize(ProfileSpacing.headerPaddingHorizontal),
    right: scaleSize(13),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: scaleSize(ProfileFontSizes.title),
    fontWeight: '700',
    lineHeight: scaleSize(24),
    // Gradient text effect (fallback to solid color)
    color: ProfileColors.primary,
  },
  notificationButton: {
    width: scaleSize(40),
    height: scaleSize(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileContainer: {
    alignItems: 'center',
    gap: scaleSize(ProfileSpacing.profileGap),
    marginTop: scaleSize(ProfileSpacing.profileTop - ProfileDimensions.gradientHeight),
    marginBottom: scaleSize(32),
  },
  avatar: {
    width: scaleSize(ProfileDimensions.avatarSize),
    height: scaleSize(ProfileDimensions.avatarSize),
    borderRadius: scaleSize(ProfileDimensions.avatarSize / 2),
    backgroundColor: '#F0F0F1',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: scaleSize(ProfileFontSizes.name),
    fontWeight: '700',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  scrollView: {
    flex: 1,
  },
  sectionsContainer: {
    gap: scaleSize(ProfileSpacing.sectionGap),
    paddingBottom: scaleSize(16),
  },
  section: {
    gap: scaleSize(ProfileSpacing.itemGap),
    paddingHorizontal: scaleSize(ProfileSpacing.sectionPaddingLeft),
    paddingLeft: scaleSize(ProfileSpacing.sectionPaddingHorizontal),
  },
  sectionTitle: {
    fontSize: scaleSize(ProfileFontSizes.sectionTitle),
    fontWeight: '400',
    color: ProfileColors.textSecondary,
    lineHeight: scaleSize(20),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(16),
  },
  menuItemText: {
    flex: 1,
    fontSize: scaleSize(ProfileFontSizes.menuItem),
    fontWeight: '400',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  submenuContainer: {
    marginTop: scaleSize(8),
    marginLeft: scaleSize(11),
    paddingLeft: scaleSize(8),
    borderLeftWidth: 2,
    borderLeftColor: '#E5E5E5',
  },
  submenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scaleSize(12),
  },
  submenuIconContainer: {
    width: scaleSize(32),
    height: scaleSize(32),
    borderRadius: scaleSize(16),
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scaleSize(12),
  },
  submenuItemText: {
    flex: 1,
    fontSize: scaleSize(14),
    fontWeight: '400',
    color: ProfileColors.textSecondary,
    lineHeight: scaleSize(20),
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingLeft: scaleSize(ProfileSpacing.logoutPaddingLeft),
  },
  logoutText: {
    fontSize: scaleSize(ProfileFontSizes.logout),
    fontWeight: '700',
    color: ProfileColors.primary,
    lineHeight: scaleSize(24),
  },
});

