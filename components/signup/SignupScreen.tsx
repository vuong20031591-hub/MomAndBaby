/**
 * SignupScreen Component
 * Màn hình đăng ký tài khoản
 */

import { BackButton } from '@/components/common';
import { PasswordStrengthMeter } from '@/components/common/PasswordStrengthMeter';
import {
    BorderRadius,
    scaleSize,
    SignupColors,
    Spacing,
} from '@/constants/signup';
import { authService } from '@/services';
import type { SignupFormData, SignupFormErrors } from '@/types/signup';
import { saveUserRole } from '@/utils/role-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AppleIcon, EyeIcon, EyeSlashIcon, GoogleIcon } from './Icons';

interface SignupScreenState {
  formData: SignupFormData;
  errors: SignupFormErrors;
  showPassword: boolean;
  showConfirmPassword: boolean;
  isLoading: boolean;
}

interface SignupScreenProps {
  role?: string;
  onGoogleSignup?: () => void;
  onAppleSignup?: () => void;
  googleLoading?: boolean;
  isAppleSignInAvailable?: boolean;
  prefilledEmail?: string;
  prefilledName?: string;
  isEmailFromSocial?: boolean;
}

export class SignupScreen extends Component<SignupScreenProps, SignupScreenState> {
  constructor(props: SignupScreenProps) {
    super(props);
    this.state = {
      formData: {
        phoneNumber: props.prefilledEmail || '',
        fullName: props.prefilledName || '',
        password: '',
        confirmPassword: '',
      },
      errors: {},
      showPassword: false,
      showConfirmPassword: false,
      isLoading: false,
    };
  }

  componentDidMount() {
    // Auto-fill email and name from social login
    if (this.props.prefilledEmail || this.props.prefilledName) {
      this.setState({
        formData: {
          ...this.state.formData,
          phoneNumber: this.props.prefilledEmail || this.state.formData.phoneNumber,
          fullName: this.props.prefilledName || this.state.formData.fullName,
        },
      });
    }
  }

  handleInputChange = (field: keyof SignupFormData, value: string) => {
    this.setState((prevState) => ({
      formData: {
        ...prevState.formData,
        [field]: value,
      },
      errors: {
        ...prevState.errors,
        [field]: undefined,
      },
    }));
  };

  togglePasswordVisibility = () => {
    this.setState((prevState) => ({
      showPassword: !prevState.showPassword,
    }));
  };

  toggleConfirmPasswordVisibility = () => {
    this.setState((prevState) => ({
      showConfirmPassword: !prevState.showConfirmPassword,
    }));
  };

  validateForm = (): boolean => {
    const { formData } = this.state;
    const errors: SignupFormErrors = {};

    // Validate phone number
    if (!formData.phoneNumber.trim()) {
      errors.phoneNumber = 'Vui lòng nhập số điện thoại';
    } else if (!/^[0-9]{10}$/.test(formData.phoneNumber.trim())) {
      errors.phoneNumber = 'Số điện thoại không hợp lệ';
    }

    // Validate full name
    if (!formData.fullName.trim()) {
      errors.fullName = 'Vui lòng nhập họ và tên';
    }

    // Validate password
    if (!formData.password) {
      errors.password = 'Vui lòng nhập mật khẩu';
    } else {
      // Check all requirements
      const hasMinLength = formData.password.length >= 8;
      const hasUpperCase = /[A-Z]/.test(formData.password);
      const hasDigit = /\d/.test(formData.password);
      const specialChars = formData.password.match(/[!@#$%^&*(),.?":{}|<>]/g);
      const hasExactlyOneSpecial = specialChars !== null && specialChars.length === 1;

      if (!hasMinLength || !hasUpperCase || !hasDigit || !hasExactlyOneSpecial) {
        errors.password = 'Mật khẩu chưa đáp ứng đủ yêu cầu';
      }
    }

    // Validate confirm password
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Vui lòng nhập lại mật khẩu';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Mật khẩu không khớp';
    }

    this.setState({ errors });
    return Object.keys(errors).length === 0;
  };

  handleSignup = async () => {
    if (!this.validateForm()) {
      return;
    }

    this.setState({ isLoading: true });

    try {
      // Save role to AsyncStorage
      const userRole = this.props.role || 'pregnant';
      await saveUserRole(userRole as 'pregnant' | 'family');
      console.log('[SignupScreen] Saved role to AsyncStorage:', userRole);

      // Send OTP
      const result = await authService.sendOTP({
        phone: this.state.formData.phoneNumber,
        purpose: 'register',
      });

      this.setState({ isLoading: false });

      // Navigate to OTP verification screen with data
      router.push({
        pathname: '/otp',
        params: {
          phoneNumber: this.state.formData.phoneNumber,
          fullName: this.state.formData.fullName,
          password: this.state.formData.password,
          sessionId: result.sessionId,
          role: this.props.role || 'pregnant',
        },
      });
    } catch (error: any) {
      this.setState({ isLoading: false });
      Alert.alert('Lỗi', error.message || 'Không thể gửi OTP. Vui lòng thử lại.');
    }
  };

  handleBack = () => {
    router.back();
  };

  handleLogin = () => {
    router.push('/login');
  };

  handleGoogleSignup = async () => {
    if (this.props.onGoogleSignup) {
      this.props.onGoogleSignup();
    }
  };

  handleAppleSignup = async () => {
    if (this.props.onAppleSignup) {
      this.props.onAppleSignup();
    }
  };

  render() {
    const { formData, errors, showPassword, showConfirmPassword, isLoading } = this.state;
    const isFormValid =
      formData.phoneNumber.trim() !== '' &&
      formData.fullName.trim() !== '' &&
      formData.password !== '' &&
      formData.confirmPassword !== '';

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={SignupColors.white} />

        {/* Top Gradient */}
        <LinearGradient
          colors={SignupColors.topGradient}
          locations={[0, 1]}
          style={styles.topGradient}
        />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Title Section */}
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.titleSection}>
            <Text style={styles.title}>
              <Text style={styles.titleGradient}>Chào mừng bạn đến với TenApp</Text>
            </Text>
            <Text style={styles.subtitle}>
              Hãy tạo tài khoản để theo dõi thai kỳ, nhận cẩm nang chăm sóc mẹ & bé và san sẻ yêu
              thương!
            </Text>
          </Animated.View>

          {/* Form Section */}
          <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.formSection}>
            {/* Phone Number Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={[
                  styles.input,
                  this.props.isEmailFromSocial && styles.inputDisabled
                ]}
                placeholder={this.props.isEmailFromSocial ? "Email từ Google Sign In" : "Số điện thoại"}
                placeholderTextColor={SignupColors.neutral}
                value={formData.phoneNumber}
                onChangeText={(text) => this.handleInputChange('phoneNumber', text)}
                keyboardType={this.props.isEmailFromSocial ? "email-address" : "phone-pad"}
                maxLength={this.props.isEmailFromSocial ? 100 : 10}
                editable={!this.props.isEmailFromSocial}
              />
              {errors.phoneNumber && <Text style={styles.errorText}>{errors.phoneNumber}</Text>}
            </View>

            {/* Full Name Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={[
                  styles.input,
                  this.props.isEmailFromSocial && this.props.prefilledName && styles.inputDisabled
                ]}
                placeholder={this.props.isEmailFromSocial && this.props.prefilledName ? "Tên từ Google Sign In" : "Họ và tên"}
                placeholderTextColor={SignupColors.neutral}
                value={formData.fullName}
                onChangeText={(text) => this.handleInputChange('fullName', text)}
                editable={!(this.props.isEmailFromSocial && this.props.prefilledName)}
              />
              {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Mật khẩu"
                  placeholderTextColor={SignupColors.neutral}
                  value={formData.password}
                  onChangeText={(text) => this.handleInputChange('password', text)}
                  secureTextEntry={!showPassword}
                  editable={true}
                  autoComplete="password"
                  textContentType="newPassword"
                />
                <TouchableOpacity onPress={this.togglePasswordVisibility} style={styles.eyeIcon}>
                  {showPassword ? (
                    <EyeIcon size={scaleSize(24)} />
                  ) : (
                    <EyeSlashIcon size={scaleSize(24)} />
                  )}
                </TouchableOpacity>
              </View>

              {/* Password Strength Meter */}
              <PasswordStrengthMeter password={formData.password} />

              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Nhập lại mật khẩu"
                  placeholderTextColor={SignupColors.neutral}
                  value={formData.confirmPassword}
                  onChangeText={(text) => this.handleInputChange('confirmPassword', text)}
                  secureTextEntry={!showConfirmPassword}
                  editable={true}
                  autoComplete="password"
                  textContentType="password"
                />
                <TouchableOpacity
                  onPress={this.toggleConfirmPasswordVisibility}
                  style={styles.eyeIcon}>
                  {showConfirmPassword ? (
                    <EyeIcon size={scaleSize(24)} />
                  ) : (
                    <EyeSlashIcon size={scaleSize(24)} />
                  )}
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}
            </View>
          </Animated.View>

          {/* Signup Button */}
          <Animated.View entering={FadeInDown.delay(600).duration(600)} style={styles.buttonSection}>
            <TouchableOpacity
              onPress={this.handleSignup}
              disabled={!isFormValid || isLoading}
              style={[styles.signupButton, (!isFormValid || isLoading) && styles.signupButtonDisabled]}
              activeOpacity={0.8}>
              <LinearGradient
                colors={isFormValid && !isLoading ? SignupColors.gradient : ['#CCCCCC', '#CCCCCC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}>
                {isLoading ? (
                  <ActivityIndicator color={SignupColors.white} />
                ) : (
                  <Text style={styles.signupButtonText}>Đăng ký</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>hoặc đăng ký với</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Login Buttons */}
            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity
                onPress={this.handleGoogleSignup}
                style={styles.socialButton}
                activeOpacity={0.8}>
                <View style={styles.iconContainer}>
                  <GoogleIcon size={scaleSize(22)} />
                </View>
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>

              {/* Apple Button - Only show on iOS */}
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  onPress={this.handleAppleSignup}
                  style={[styles.socialButton, styles.appleButton]}
                  activeOpacity={0.8}>
                  <View style={styles.iconContainer}>
                    <AppleIcon size={scaleSize(22)} />
                  </View>
                  <Text style={[styles.socialButtonText, styles.appleButtonText]}>Apple</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>

          {/* Terms */}
          <Text style={styles.termsText}>
            Bằng việc tiếp tục, bạn đồng ý với Điều khoản sử dụng và Chính sách bảo mật của TenApp
          </Text>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginQuestion}>Bạn đã có tài khoản?</Text>
            <TouchableOpacity onPress={this.handleLogin}>
              <Text style={styles.loginLink}>Đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Home Indicator */}
        <View style={styles.homeIndicatorContainer}>
          <View style={styles.homeIndicator} />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SignupColors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  header: {
    paddingTop: scaleSize(59),
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: scaleSize(100),
  },
  titleSection: {
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  title: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    lineHeight: scaleSize(24),
    letterSpacing: 0.15,
    textAlign: 'center',
  },
  titleGradient: {
    color: SignupColors.primary,
  },
  subtitle: {
    fontSize: scaleSize(16),
    fontWeight: '400',
    lineHeight: scaleSize(24),
    color: SignupColors.neutral,
    textAlign: 'center',
  },
  formSection: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  inputContainer: {
    gap: Spacing.xs,
  },
  input: {
    backgroundColor: SignupColors.neutralLight,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    fontSize: scaleSize(16),
    color: SignupColors.black,
  },
  inputDisabled: {
    backgroundColor: '#f0f0f0',
    color: '#999',
    opacity: 0.7,
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SignupColors.neutralLight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: Spacing.md,
    fontSize: scaleSize(16),
    color: SignupColors.black,
  },
  eyeIcon: {
    padding: Spacing.xs,
  },
  errorText: {
    fontSize: scaleSize(12),
    color: SignupColors.primary,
    marginTop: Spacing.xs,
  },
  helperText: {
    fontSize: scaleSize(11),
    color: SignupColors.neutral,
    marginTop: Spacing.xs,
    lineHeight: scaleSize(16),
  },
  buttonSection: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  signupButton: {
    width: '100%',
  },
  signupButtonDisabled: {
    opacity: 0.5,
  },
  gradientButton: {
    height: scaleSize(56),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  signupButtonText: {
    fontSize: scaleSize(18),
    fontWeight: '600',
    color: SignupColors.white,
    textAlign: 'center',
    includeFontPadding: false,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: SignupColors.neutralBorder,
  },
  dividerText: {
    fontSize: scaleSize(14),
    color: SignupColors.neutral,
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  iconContainer: {
    width: scaleSize(22),
    height: scaleSize(22),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(14),
    paddingHorizontal: scaleSize(16),
    borderRadius: BorderRadius.sm,
    borderWidth: 1.5,
    borderColor: SignupColors.neutralBorder,
    backgroundColor: SignupColors.white,
  },
  appleButton: {
    backgroundColor: SignupColors.black,
    borderColor: SignupColors.black,
  },
  socialButtonText: {
    fontSize: scaleSize(15),
    fontWeight: '400',
    color: SignupColors.black,
  },
  appleButtonText: {
    color: SignupColors.white,
  },
  termsText: {
    fontSize: scaleSize(14),
    color: SignupColors.neutralSecondary,
    textAlign: 'center',
    lineHeight: scaleSize(20),
    marginBottom: Spacing.md,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: scaleSize(4),
    marginBottom: Spacing.lg,
  },
  loginQuestion: {
    fontSize: scaleSize(16),
    fontWeight: '400',
    color: SignupColors.neutralSecondary,
  },
  loginLink: {
    fontSize: scaleSize(16),
    fontWeight: '700',
    color: SignupColors.primary,
    letterSpacing: 0.15,
  },
  homeIndicatorContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: scaleSize(21),
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeIndicator: {
    width: scaleSize(139),
    height: scaleSize(5),
    borderRadius: BorderRadius.full,
    backgroundColor: SignupColors.black,
  },
});

