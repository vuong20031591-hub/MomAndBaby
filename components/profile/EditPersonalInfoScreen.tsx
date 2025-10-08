/**
 * Edit Personal Info Screen Component
 * Allows user to edit their personal information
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
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface EditPersonalInfoState {
  name: string;
  phone: string;
  email: string;
  birthday: string;
  password: string;
}

/**
 * Input Field Component
 */
const InputField: React.FC<{
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  rightIcon?: string;
  rightText?: string;
  onRightPress?: () => void;
  secureTextEntry?: boolean;
}> = ({
  label,
  value,
  onChangeText,
  placeholder,
  rightIcon,
  rightText,
  onRightPress,
  secureTextEntry,
}) => (
  <View style={styles.inputContainer}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={ProfileColors.textSecondary}
        secureTextEntry={secureTextEntry}
      />
      {rightIcon && (
        <TouchableOpacity onPress={onRightPress} activeOpacity={0.7}>
          <Ionicons name={rightIcon as any} size={24} color={ProfileColors.textPrimary} />
        </TouchableOpacity>
      )}
      {rightText && (
        <TouchableOpacity onPress={onRightPress} activeOpacity={0.7}>
          <Text style={styles.rightText}>{rightText}</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

/**
 * Edit Personal Info Screen Component
 */
export class EditPersonalInfoScreen extends Component<{}, EditPersonalInfoState> {
  state: EditPersonalInfoState = {
    name: 'Nguyễn Văn A',
    phone: '0123 456 789',
    email: 'nguyenvan@gmail.com',
    birthday: '01/01/2000',
    password: '*********',
  };

  handleBack = () => {
    router.back();
  };

  handleSave = () => {
    Alert.alert('Thành công', 'Thông tin đã được lưu', [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  handleChangePassword = () => {
    router.push('/change-password' as any);
  };

  handleSelectBirthday = () => {
    Alert.alert('Thông báo', 'Tính năng "Chọn ngày sinh" sẽ được phát triển sau');
  };

  render() {
    const { name, phone, email, birthday, password } = this.state;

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

        {/* Form */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <InputField
              label="Tên tài khoản"
              value={name}
              onChangeText={(text) => this.setState({ name: text })}
              placeholder="Nhập tên tài khoản"
            />
            <InputField
              label="Số điện thoại"
              value={phone}
              onChangeText={(text) => this.setState({ phone: text })}
              placeholder="Nhập số điện thoại"
            />
            <InputField
              label="Email"
              value={email}
              onChangeText={(text) => this.setState({ email: text })}
              placeholder="Nhập email"
            />
            <InputField
              label="Ngày sinh"
              value={birthday}
              onChangeText={(text) => this.setState({ birthday: text })}
              placeholder="DD/MM/YYYY"
              rightIcon="calendar-outline"
              onRightPress={this.handleSelectBirthday}
            />
            <InputField
              label="Mật khẩu"
              value={password}
              onChangeText={(text) => this.setState({ password: text })}
              placeholder="Nhập mật khẩu"
              rightText="Thay đổi"
              onRightPress={this.handleChangePassword}
              secureTextEntry
            />
          </View>
        </ScrollView>

        {/* Bottom Bar with Save Button */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.saveButtonContainer}
            onPress={this.handleSave}
            activeOpacity={0.7}>
            <LinearGradient
              colors={['rgba(255, 151, 153, 1)', 'rgba(255, 82, 86, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Lưu thông tin</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
    marginBottom: scaleSize(35),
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
  formContainer: {
    gap: scaleSize(24),
    paddingHorizontal: scaleSize(16),
    paddingBottom: scaleSize(100),
  },
  inputContainer: {
    gap: scaleSize(16),
  },
  label: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(16),
  },
  input: {
    flex: 1,
    fontSize: scaleSize(16),
    fontWeight: '400',
    color: ProfileColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  rightText: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: ProfileColors.primary,
    lineHeight: scaleSize(24),
  },
  bottomBar: {
    backgroundColor: ProfileColors.background,
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(16),
    paddingBottom: scaleSize(34),
    shadowColor: 'rgba(112, 144, 176, 0.1)',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
  saveButtonContainer: {
    width: '100%',
  },
  saveButton: {
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: scaleSize(8),
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: scaleSize(16),
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: scaleSize(20),
  },
});

