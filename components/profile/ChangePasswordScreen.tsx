/**
 * Change Password Screen Component
 * Allows user to change their password
 */

import { ProfileColors, scaleSize } from '@/constants/profile';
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
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ChangePasswordState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  showCurrentPassword: boolean;
  showNewPassword: boolean;
  showConfirmPassword: boolean;
  isChanging: boolean;
}

/**
 * Password Input Component
 */
const PasswordInput: React.FC<{
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  showPassword: boolean;
  onTogglePassword: () => void;
}> = ({ placeholder, value, onChangeText, showPassword, onTogglePassword }) => (
  <View style={styles.inputWrapper}>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={ProfileColors.textSecondary}
      secureTextEntry={!showPassword}
    />
    <TouchableOpacity onPress={onTogglePassword} activeOpacity={0.7}>
      <Ionicons
        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
        size={24}
        color={ProfileColors.textPrimary}
      />
    </TouchableOpacity>
  </View>
);

/**
 * Change Password Screen Component
 */
export class ChangePasswordScreen extends Component<{}, ChangePasswordState> {
  state: ChangePasswordState = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    showCurrentPassword: false,
    showNewPassword: false,
    showConfirmPassword: false,
    isChanging: false,
  };

  handleBack = () => {
    router.back();
  };

  handleChangePassword = async () => {
    const { currentPassword, newPassword, confirmPassword, isChanging } = this.state;

    if (isChanging) return;

    // Validate inputs
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu mới không khớp');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    // Check password strength (same as register validation)
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]*$/;
    if (!passwordRegex.test(newPassword)) {
      Alert.alert(
        'Mật khẩu yếu',
        'Mật khẩu phải có ít nhất:\n• 1 chữ in hoa\n• 1 chữ số\n• 1 ký tự đặc biệt (!@#$%^&*...)'
      );
      return;
    }

    // Count special characters
    const specialChars = newPassword.match(/[!@#$%^&*(),.?":{}|<>]/g);
    if (!specialChars || specialChars.length !== 1) {
      Alert.alert('Mật khẩu yếu', 'Mật khẩu phải có đúng 1 ký tự đặc biệt');
      return;
    }

    this.setState({ isChanging: true });

    try {
      const authService = require('@/services/auth.service').default;
      await authService.changePassword(currentPassword, newPassword);

      Alert.alert('Thành công', 'Mật khẩu đã được thay đổi', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('[ChangePassword] Error:', error);
      Alert.alert('Lỗi', error.message || 'Không thể đổi mật khẩu');
    } finally {
      this.setState({ isChanging: false });
    }
  };

  render() {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
      showCurrentPassword,
      showNewPassword,
      showConfirmPassword,
      isChanging,
    } = this.state;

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
            <Text style={styles.headerTitle}>Đổi mật khẩu</Text>
            <View style={styles.placeholder} />
          </View>
        </View>

        {/* Content */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.contentContainer}>
            {/* Title Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>Đổi mật khẩu</Text>
              <Text style={styles.subtitle}>
                Đặt mật khẩu mạnh để tăng cường bảo mật cho tài khoản của bạn!
              </Text>
            </View>

            {/* Password Inputs */}
            <View style={styles.inputsContainer}>
              <PasswordInput
                placeholder="Mật khẩu hiện tại"
                value={currentPassword}
                onChangeText={(text) => this.setState({ currentPassword: text })}
                showPassword={showCurrentPassword}
                onTogglePassword={() =>
                  this.setState({ showCurrentPassword: !showCurrentPassword })
                }
              />
              <PasswordInput
                placeholder="Mật khẩu mới"
                value={newPassword}
                onChangeText={(text) => this.setState({ newPassword: text })}
                showPassword={showNewPassword}
                onTogglePassword={() => this.setState({ showNewPassword: !showNewPassword })}
              />
              <PasswordInput
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChangeText={(text) => this.setState({ confirmPassword: text })}
                showPassword={showConfirmPassword}
                onTogglePassword={() =>
                  this.setState({ showConfirmPassword: !showConfirmPassword })
                }
              />
            </View>

            {/* Change Password Button */}
            <TouchableOpacity
              style={styles.changeButtonContainer}
              onPress={this.handleChangePassword}
              activeOpacity={0.7}
              disabled={isChanging}>
              <LinearGradient
                colors={['rgba(255, 151, 153, 1)', 'rgba(255, 82, 86, 1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.changeButton}>
                <Text style={styles.changeButtonText}>
                  {isChanging ? 'Đang xử lý...' : 'Đổi mật khẩu'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Password Requirements */}
            <View style={styles.requirementsContainer}>
              <Text style={styles.requirementsTitle}>Yêu cầu mật khẩu:</Text>
              <Text style={styles.requirementText}>• Ít nhất 8 ký tự</Text>
              <Text style={styles.requirementText}>• Có ít nhất 1 chữ in hoa (A-Z)</Text>
              <Text style={styles.requirementText}>• Có ít nhất 1 chữ số (0-9)</Text>
              <Text style={styles.requirementText}>• Có đúng 1 ký tự đặc biệt (!@#$%^&*...)</Text>
            </View>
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
  headerTitle: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    lineHeight: scaleSize(24),
    color: ProfileColors.textPrimary,
  },
  placeholder: {
    width: scaleSize(40),
    height: scaleSize(40),
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(27),
    gap: scaleSize(24),
  },
  titleSection: {
    gap: scaleSize(8),
  },
  title: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    lineHeight: scaleSize(24),
    // Gradient text (fallback to solid color)
    color: ProfileColors.primary,
  },
  subtitle: {
    fontSize: scaleSize(14),
    fontWeight: '400',
    lineHeight: scaleSize(20),
    color: ProfileColors.textSecondary,
  },
  inputsContainer: {
    gap: scaleSize(24),
  },
  inputWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(16),
    gap: scaleSize(10),
  },
  input: {
    flex: 1,
    fontSize: scaleSize(16),
    fontWeight: '400',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  changeButtonContainer: {
    marginTop: scaleSize(0),
  },
  changeButton: {
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: scaleSize(8),
    alignItems: 'center',
  },
  changeButtonText: {
    fontSize: scaleSize(16),
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: scaleSize(20),
  },
  requirementsContainer: {
    gap: scaleSize(8),
    paddingTop: scaleSize(8),
  },
  requirementsTitle: {
    fontSize: scaleSize(14),
    fontWeight: '700',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(20),
  },
  requirementText: {
    fontSize: scaleSize(13),
    fontWeight: '400',
    color: ProfileColors.textSecondary,
    lineHeight: scaleSize(18),
  },
});

