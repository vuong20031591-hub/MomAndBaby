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
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';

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

interface UserInfo {
  id: string;
  phone: string;
  name: string;
  email?: string;
  role: string;
  avatar?: string;
  bio?: string;
  isVerified: boolean;
  socialProvider?: string;
  pregnancyInfo?: any;
  stats: {
    postsCount: number;
    followersCount: number;
    followingCount: number;
  };
}

interface PersonalInfoScreenState {
  showPasswordModal: boolean;
  password: string;
  isDeleting: boolean;
  userInfo: UserInfo | null;
  isLoading: boolean;
}

/**
 * Personal Info Screen Component
 */
export class PersonalInfoScreen extends Component<{}, PersonalInfoScreenState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      showPasswordModal: false,
      password: '',
      isDeleting: false,
      userInfo: null,
      isLoading: true,
    };
  }

  componentDidMount() {
    this.loadUserInfo();
  }

  loadUserInfo = async () => {
    try {
      const authService = require('@/services/auth.service').default;
      const userInfo = await authService.getCurrentUser();
      this.setState({ userInfo, isLoading: false });
    } catch (error: any) {
      console.error('[PersonalInfo] Load user error:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin người dùng');
      this.setState({ isLoading: false });
    }
  };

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
            this.setState({ showPasswordModal: true });
          },
        },
      ]
    );
  };

  handleConfirmDelete = async () => {
    const { password } = this.state;

    if (!password.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu để xác nhận');
      return;
    }

    this.setState({ isDeleting: true });

    try {
      const authService = require('@/services/auth.service').default;
      await authService.deleteAccount(password);

      this.setState({ showPasswordModal: false, password: '', isDeleting: false });

      Alert.alert(
        'Thành công',
        'Tài khoản của bạn đã được xóa thành công',
        [
          {
            text: 'OK',
            onPress: () => {
              router.replace('/');
            },
          },
        ],
        { cancelable: false }
      );
    } catch (error: any) {
      this.setState({ isDeleting: false });
      Alert.alert('Lỗi', error.message || 'Không thể xóa tài khoản. Vui lòng thử lại.');
    }
  };

  handleCancelDelete = () => {
    this.setState({ showPasswordModal: false, password: '' });
  };

  maskPhone = (phone: string): string => {
    if (phone.length < 10) return phone;
    return phone.substring(0, 4) + '***' + phone.substring(7);
  };

  formatDate = (dateString: string | Date): string => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return '';
    }
  };

  render() {
    const { showPasswordModal, password, isDeleting, userInfo, isLoading } = this.state;

    if (isLoading) {
      return (
        <View style={[styles.container, styles.centerContent]}>
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      );
    }

    if (!userInfo) {
      return (
        <View style={[styles.container, styles.centerContent]}>
          <Text style={styles.errorText}>Không thể tải thông tin người dùng</Text>
        </View>
      );
    }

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
            {userInfo.avatar ? (
              <Image
                source={{ uri: userInfo.avatar }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <Ionicons name="person" size={60} color={ProfileColors.textSecondary} />
            )}
          </View>
        </View>

        {/* Info Section */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.infoContainer}>
            <InfoRow label="Tên tài khoản" value={userInfo.name} />
            <InfoRow label="Số điện thoại" value={this.maskPhone(userInfo.phone)} />
            {userInfo.email ? (
              <InfoRow label="Email" value={userInfo.email} />
            ) : (
              <InfoRow
                label="Email"
                value="Thêm"
                isAction
                onPress={this.handleEdit}
              />
            )}
            {userInfo.pregnancyInfo?.dueDate ? (
              <InfoRow 
                label="Ngày dự sinh" 
                value={this.formatDate(userInfo.pregnancyInfo.dueDate)} 
              />
            ) : (
              <InfoRow
                label="Ngày dự sinh"
                value="Thêm"
                isAction
                onPress={this.handleAddBirthday}
              />
            )}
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

        {/* Password Confirmation Modal */}
        <Modal
          visible={showPasswordModal}
          transparent
          animationType="fade"
          onRequestClose={this.handleCancelDelete}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Xác nhận xóa tài khoản</Text>
              <Text style={styles.modalDescription}>
                Vui lòng nhập mật khẩu của bạn để xác nhận xóa tài khoản
              </Text>

              <TextInput
                style={styles.passwordInput}
                placeholder="Nhập mật khẩu"
                placeholderTextColor={ProfileColors.textSecondary}
                secureTextEntry
                value={password}
                onChangeText={(text) => this.setState({ password: text })}
                editable={!isDeleting}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={this.handleCancelDelete}
                  activeOpacity={0.7}
                  disabled={isDeleting}>
                  <Text style={styles.cancelButtonText}>Hủy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={this.handleConfirmDelete}
                  activeOpacity={0.7}
                  disabled={isDeleting}>
                  <LinearGradient
                    colors={['rgba(255, 151, 153, 1)', 'rgba(255, 82, 86, 1)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.confirmButtonGradient}>
                    <Text style={styles.confirmButtonText}>
                      {isDeleting ? 'Đang xóa...' : 'Xác nhận'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scaleSize(24),
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: scaleSize(16),
    padding: scaleSize(24),
    gap: scaleSize(16),
  },
  modalTitle: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    color: ProfileColors.textPrimary,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: scaleSize(14),
    fontWeight: '400',
    color: ProfileColors.textSecondary,
    textAlign: 'center',
    lineHeight: scaleSize(20),
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: scaleSize(8),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(16),
    fontSize: scaleSize(16),
    color: ProfileColors.textPrimary,
    marginTop: scaleSize(8),
  },
  modalButtons: {
    flexDirection: 'row',
    gap: scaleSize(12),
    marginTop: scaleSize(8),
  },
  modalButton: {
    flex: 1,
    borderRadius: scaleSize(8),
    overflow: 'hidden',
  },
  cancelButton: {
    backgroundColor: '#F7F7F7',
    paddingVertical: scaleSize(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: scaleSize(16),
    fontWeight: '600',
    color: ProfileColors.textSecondary,
  },
  confirmButton: {
    overflow: 'hidden',
  },
  confirmButtonGradient: {
    paddingVertical: scaleSize(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: scaleSize(16),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: scaleSize(16),
    color: ProfileColors.textSecondary,
  },
  errorText: {
    fontSize: scaleSize(16),
    color: ProfileColors.primary,
  },
});

