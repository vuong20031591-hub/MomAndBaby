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
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

/**
 * Menu Item Component
 */
const MenuItem: React.FC<{
  icon: string;
  title: string;
  onPress: () => void;
}> = ({ icon, title, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <Ionicons name={icon as any} size={24} color={ProfileColors.textPrimary} />
    <Text style={styles.menuItemText}>{title}</Text>
    <Ionicons name="chevron-forward" size={24} color={ProfileColors.textSecondary} />
  </TouchableOpacity>
);

/**
 * Section Component
 */
const Section: React.FC<{
  title: string;
  items: Array<{ id: string; title: string; icon: string }>;
  onItemPress: (id: string) => void;
}> = ({ title, items, onItemPress }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {items.map((item) => (
      <MenuItem
        key={item.id}
        icon={item.icon}
        title={item.title}
        onPress={() => onItemPress(item.id)}
      />
    ))}
  </View>
);

/**
 * Profile Screen Component
 */
export class ProfileScreen extends Component {
  handleMenuItemPress = (itemId: string) => {
    console.log('Menu item pressed:', itemId);

    // Navigate to Personal Info screen
    if (itemId === 'personal-info') {
      router.push('/personal-info' as any);
      return;
    }

    // TODO: Navigate to other screens
    Alert.alert('Thông báo', `Tính năng "${itemId}" sẽ được phát triển sau`);
  };

  handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?\n\n' +
        'Tất cả dữ liệu sẽ bị xóa:\n' +
        '• Thông tin đăng nhập\n' +
        '• Tokens\n' +
        '• User role\n' +
        '• Onboarding status\n\n' +
        'App sẽ quay về màn hình Onboarding.',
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
              Alert.alert('✅ Thành công', 'Đã đăng xuất thành công');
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
            <TouchableOpacity style={styles.notificationButton} activeOpacity={0.7}>
              <Ionicons name="notifications-outline" size={24} color={ProfileColors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Info */}
        <View style={styles.profileContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={60} color={ProfileColors.textSecondary} />
          </View>
          <Text style={styles.name}>{ProfileText.defaultName}</Text>
        </View>

        {/* Menu Sections */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionsContainer}>
            {/* Personal Section */}
            <Section
              title={ProfileText.personalSection}
              items={PERSONAL_MENU}
              onItemPress={this.handleMenuItemPress}
            />

            {/* App Section */}
            <Section
              title={ProfileText.appSection}
              items={APP_MENU}
              onItemPress={this.handleMenuItemPress}
            />

            {/* Policy Section */}
            <Section
              title={ProfileText.policySection}
              items={POLICY_MENU}
              onItemPress={this.handleMenuItemPress}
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

