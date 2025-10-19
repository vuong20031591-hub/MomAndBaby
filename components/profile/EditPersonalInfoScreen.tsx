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
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { authService } from '@/services';

interface EditPersonalInfoState {
  name: string;
  phone: string;
  email: string;
  dueDate: Date | null;
  showDatePicker: boolean;
  userRole: string;
  isLoading: boolean;
  isSaving: boolean;
  avatarUri: string | null;
  isUploadingAvatar: boolean;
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
    name: '',
    phone: '',
    email: '',
    dueDate: null,
    showDatePicker: false,
    userRole: '',
    isLoading: true,
    isSaving: false,
    avatarUri: null,
    isUploadingAvatar: false,
  };

  componentDidMount() {
    this.loadUserInfo();
  }

  loadUserInfo = async () => {
    try {
      const userInfo = await authService.getCurrentUser();
      this.setState({
        name: userInfo.name || '',
        phone: userInfo.phone || '',
        email: userInfo.email || '',
        dueDate: userInfo.pregnancyInfo?.dueDate ? new Date(userInfo.pregnancyInfo.dueDate) : null,
        userRole: userInfo.role || '',
        avatarUri: userInfo.avatar || null,
        isLoading: false,
      });
    } catch (error: any) {
      console.error('[EditPersonalInfo] Load user error:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin người dùng');
      this.setState({ isLoading: false });
    }
  };

  handleBack = () => {
    router.back();
  };

  pickImage = async () => {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.status !== 'granted') {
        Alert.alert('Cần quyền truy cập', 'Vui lòng cấp quyền truy cập thư viện ảnh');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        this.setState({ 
          avatarUri: result.assets[0].uri,
          isUploadingAvatar: false,
        });
      }
    } catch (error: any) {
      console.error('[EditPersonalInfo] Pick image error:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
    }
  };

  handleSave = async () => {
    const { name, email, dueDate, userRole, isSaving, avatarUri } = this.state;

    if (isSaving) return;

    // Validate name
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên tài khoản');
      return;
    }

    // Validate email if provided
    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        Alert.alert('Lỗi', 'Email không hợp lệ');
        return;
      }
    }

    this.setState({ isSaving: true });

    try {
      const updateData: any = {
        name: name.trim(),
        email: email.trim() || null,
      };

      // Upload avatar if changed (local URI)
      if (avatarUri && avatarUri.startsWith('file://')) {
        console.log('[EditPersonalInfo] Uploading new avatar...');
        const avatarUrl = await authService.uploadAvatar(avatarUri);
        updateData.avatar = avatarUrl;
        console.log('[EditPersonalInfo] Avatar uploaded:', avatarUrl);
      } else if (avatarUri && avatarUri.startsWith('http')) {
        // Keep existing avatar URL
        updateData.avatar = avatarUri;
      }

      // Add dueDate if user is pregnant
      if (userRole === 'pregnant') {
        updateData.dueDate = dueDate ? dueDate.toISOString() : null;
      }

      await authService.updateProfile(updateData);

      Alert.alert('Thành công', 'Thông tin đã được cập nhật', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('[EditPersonalInfo] Save error:', error);
      Alert.alert('Lỗi', error.message || 'Không thể cập nhật thông tin');
    } finally {
      this.setState({ isSaving: false });
    }
  };

  handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      this.setState({ showDatePicker: false });
    }
    
    if (selectedDate) {
      this.setState({ dueDate: selectedDate });
    }
  };

  formatDate = (date: Date | null): string => {
    if (!date) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  handleChangePassword = () => {
    router.push('/change-password' as any);
  };

  render() {
    const { name, phone, email, dueDate, showDatePicker, userRole, isLoading, isSaving, avatarUri, isUploadingAvatar } = this.state;

    if (isLoading) {
      return (
        <View style={[styles.container, styles.centerContent]}>
          <Text style={styles.loadingText}>Đang tải...</Text>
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
            <Text style={styles.title}>Sửa thông tin</Text>
            <View style={styles.placeholder} />
          </View>
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <TouchableOpacity 
            style={styles.avatar} 
            onPress={this.pickImage}
            activeOpacity={0.8}
            disabled={isUploadingAvatar}
          >
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={60} color={ProfileColors.textSecondary} />
              </View>
            )}
            
            {/* Camera Button */}
            <View style={styles.cameraButton}>
              {isUploadingAvatar ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              )}
            </View>
          </TouchableOpacity>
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
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Số điện thoại</Text>
              <View style={[styles.inputWrapper, styles.disabledInput]}>
                <Text style={styles.disabledText}>{phone}</Text>
              </View>
              <Text style={styles.helperText}>Số điện thoại không thể thay đổi</Text>
            </View>
            <InputField
              label="Email"
              value={email}
              onChangeText={(text) => this.setState({ email: text })}
              placeholder="Nhập email (không bắt buộc)"
            />
            
            {/* Date Picker for pregnant users */}
            {userRole === 'pregnant' && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Ngày dự sinh</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => this.setState({ showDatePicker: true })}
                  activeOpacity={0.7}>
                  <Text style={[styles.input, dueDate ? {} : styles.placeholderText]}>
                    {dueDate ? this.formatDate(dueDate) : 'Chọn ngày dự sinh'}
                  </Text>
                  <Ionicons name="calendar-outline" size={24} color={ProfileColors.textPrimary} />
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={dueDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={this.handleDateChange}
                    minimumDate={new Date()}
                  />
                )}
              </View>
            )}

            <View style={styles.changePasswordContainer}>
              <Text style={styles.label}>Mật khẩu</Text>
              <TouchableOpacity
                style={styles.changePasswordButton}
                onPress={this.handleChangePassword}
                activeOpacity={0.7}>
                <Text style={styles.changePasswordText}>Thay đổi mật khẩu</Text>
                <Ionicons name="chevron-forward" size={20} color={ProfileColors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Bar with Save Button */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.saveButtonContainer}
            onPress={this.handleSave}
            activeOpacity={0.7}
            disabled={isSaving}>
            <LinearGradient
              colors={['rgba(255, 151, 153, 1)', 'rgba(255, 82, 86, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButton}>
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Đang lưu...' : 'Lưu thông tin'}
              </Text>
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
    position: 'relative',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: scaleSize(ProfileDimensions.avatarSize / 2),
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F1',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: scaleSize(40),
    height: scaleSize(40),
    borderRadius: scaleSize(20),
    backgroundColor: ProfileColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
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
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: scaleSize(16),
    color: ProfileColors.textSecondary,
  },
  disabledInput: {
    backgroundColor: '#E8E8E8',
  },
  disabledText: {
    fontSize: scaleSize(16),
    fontWeight: '400',
    color: ProfileColors.textSecondary,
    lineHeight: scaleSize(24),
  },
  helperText: {
    fontSize: scaleSize(12),
    color: ProfileColors.textSecondary,
    marginTop: scaleSize(-8),
  },
  changePasswordContainer: {
    gap: scaleSize(16),
  },
  changePasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7F7F7',
    borderRadius: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(16),
  },
  changePasswordText: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: ProfileColors.primary,
    lineHeight: scaleSize(24),
  },
  placeholderText: {
    color: ProfileColors.textSecondary,
  },
});

