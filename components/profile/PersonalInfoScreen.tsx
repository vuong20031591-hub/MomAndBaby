/**
 * Personal Info Screen Component
 * Displays user personal information
 */

import { ProfileColors, ProfileDimensions, scaleSize } from '@/constants/profile';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

/**
 * Info Row Component
 */
const InfoRow: React.FC<{
  label: string;
  value: string;
  isAction?: boolean;
  onPress?: () => void;
}> = ({ label, value, isAction, onPress }) => (
  <View style={styles.infoRow}>
    <Text style={styles.label}>{label}</Text>
    {isAction ? (
      <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.7}>
        <Ionicons name="add" size={24} color={ProfileColors.primary} />
        <Text style={styles.actionText}>{value}</Text>
      </TouchableOpacity>
    ) : (
      <Text style={styles.value}>{value}</Text>
    )}
  </View>
);

/**
 * Personal Info Screen Component
 */
export class PersonalInfoScreen extends Component {
  handleBack = () => {
    router.back();
  };

  handleEdit = () => {
    router.push('/edit-personal-info' as any);
  };

  handleAddBirthday = () => {
    Alert.alert('Thông báo', 'Tính năng "Thêm ngày sinh" sẽ được phát triển sau');
  };

  handleDeleteAccount = () => {
    Alert.alert(
      'Xóa tài khoản',
      'Bạn có chắc chắn muốn xóa tài khoản?\n\nHành động này không thể hoàn tác.',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Thông báo', 'Tính năng "Xóa tài khoản" sẽ được phát triển sau');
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
            <TouchableOpacity
              style={styles.backButton}
              onPress={this.handleBack}
              activeOpacity={0.7}>
              <Ionicons name="chevron-back" size={24} color={ProfileColors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Thông tin cá nhân</Text>
            <View style={styles.placeholder} />
          </View>
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={60} color={ProfileColors.textSecondary} />
          </View>
        </View>

        {/* Info Section */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.infoContainer}>
            <InfoRow label="Tên tài khoản" value="Nguyễn Văn A" />
            <InfoRow label="Số điện thoại" value="0123***789" />
            <InfoRow label="Email" value="nguyenvana@gmail.com" />
            <InfoRow
              label="Ngày sinh"
              value="Thêm"
              isAction
              onPress={this.handleAddBirthday}
            />
            <InfoRow label="Mật khẩu" value="***********" />
          </View>

          {/* Edit Button */}
          <TouchableOpacity
            style={styles.editButtonContainer}
            onPress={this.handleEdit}
            activeOpacity={0.7}>
            <LinearGradient
              colors={['rgba(255, 151, 153, 1)', 'rgba(255, 82, 86, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.editButton}>
              <Text style={styles.editButtonText}>Sửa thông tin</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Delete Account Button */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={this.handleDeleteAccount}
            activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={24} color={ProfileColors.primary} />
            <Text style={styles.deleteButtonText}>Xóa tài khoản</Text>
          </TouchableOpacity>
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
    height: scaleSize(96),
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
    top: scaleSize(59),
    left: scaleSize(16),
    right: scaleSize(16),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: scaleSize(40),
    height: scaleSize(40),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ProfileColors.iconBg,
    borderRadius: scaleSize(100),
  },
  title: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    lineHeight: scaleSize(24),
    color: ProfileColors.textPrimary,
  },
  placeholder: {
    width: scaleSize(40),
    height: scaleSize(40),
  },
  avatarContainer: {
    alignItems: 'center',
    marginTop: scaleSize(139 - 96),
    marginBottom: scaleSize(40),
  },
  avatar: {
    width: scaleSize(ProfileDimensions.avatarSize),
    height: scaleSize(ProfileDimensions.avatarSize),
    borderRadius: scaleSize(ProfileDimensions.avatarSize / 2),
    backgroundColor: '#F0F0F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  infoContainer: {
    gap: scaleSize(16),
    paddingHorizontal: scaleSize(16),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: scaleSize(83),
  },
  label: {
    fontSize: scaleSize(16),
    fontWeight: '400',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  value: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: ProfileColors.textSecondary,
    lineHeight: scaleSize(24),
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(4),
  },
  actionText: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: ProfileColors.primary,
    lineHeight: scaleSize(24),
  },
  editButtonContainer: {
    marginTop: scaleSize(32),
    marginHorizontal: scaleSize(16),
  },
  editButton: {
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: scaleSize(8),
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: scaleSize(16),
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: scaleSize(20),
  },
  deleteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    marginTop: scaleSize(16),
    marginHorizontal: scaleSize(16),
    backgroundColor: '#F7F7F7',
    borderRadius: scaleSize(8),
    marginBottom: scaleSize(32),
  },
  deleteButtonText: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: ProfileColors.primary,
    lineHeight: scaleSize(24),
  },
});

