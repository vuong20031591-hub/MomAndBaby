/**
 * OTPScreen Component
 * Màn hình xác thực mã OTP
 */

import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FontSizes,
    OTPColors,
    scaleSize,
    Spacing,
} from '@/constants/otp';
import { authService } from '@/services';
import socialAuthService from '@/services/social-auth.service';
import type { OTPState } from '@/types/otp';
import { saveUserRole } from '@/utils/role-storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { GradientText } from './GradientText';

interface OTPScreenState extends OTPState {
  isVerifying: boolean;
  currentSessionId: string | null;
}

interface OTPScreenProps {
  phoneNumber?: string;
  fullName?: string;
  password?: string;
  sessionId?: string;
  role?: string;
  isSocialLogin?: string;
  provider?: string;
  socialId?: string;
  name?: string;
  email?: string;
  avatar?: string;
}

export class OTPScreen extends Component<OTPScreenProps, OTPScreenState> {
  private inputRefs: Array<TextInput | null> = [];
  private countdownInterval?: ReturnType<typeof setInterval>;

  constructor(props: OTPScreenProps) {
    super(props);
    this.state = {
      otp: ['', '', '', '', '', ''],
      activeIndex: 0,
      isComplete: false,
      isResending: false,
      countdown: 60,
      isVerifying: false,
      currentSessionId: props.sessionId || null,
    };
  }

  componentDidMount() {
    this.startCountdown();
    // Auto focus first input
    setTimeout(() => {
      this.inputRefs[0]?.focus();
    }, 300);
  }

  componentWillUnmount() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  startCountdown = () => {
    this.setState({ countdown: 60 });
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    this.countdownInterval = setInterval(() => {
      this.setState(prevState => {
        if (prevState.countdown <= 1) {
          if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
          }
          return { countdown: 0 };
        }
        return { countdown: prevState.countdown - 1 };
      });
    }, 1000);
  };

  handleOTPChange = (value: string, index: number) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) {
      return;
    }

    const newOTP = [...this.state.otp];
    newOTP[index] = value;

    this.setState({ 
      otp: newOTP,
      activeIndex: index,
      isComplete: newOTP.every(digit => digit !== ''),
    });

    // Auto focus next input
    if (value && index < 5) {
      this.inputRefs[index + 1]?.focus();
    }
  };

  handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !this.state.otp[index] && index > 0) {
      this.inputRefs[index - 1]?.focus();
    }
  };

  handleResend = async () => {
    if (this.state.countdown > 0 || this.state.isResending) {
      return;
    }

    if (!this.state.currentSessionId) {
      Alert.alert('Lỗi', 'Không tìm thấy session ID');
      return;
    }

    console.log('[OTP] Resending OTP with sessionId:', this.state.currentSessionId);
    this.setState({ isResending: true });

    try {
      // Pass phone and purpose in case session expired
      const result = await authService.resendOTP(
        this.state.currentSessionId,
        this.props.phoneNumber,
        this.props.role === 'family' ? 'register' : 'register'
      );
      console.log('[OTP] Resend success, new sessionId:', result.sessionId);

      // Update sessionId with new one from resend
      this.setState({
        isResending: false,
        currentSessionId: result.sessionId,
      });
      this.startCountdown();
      Alert.alert('Thành công', 'Mã OTP đã được gửi lại');
    } catch (error: any) {
      console.error('[OTP] Resend failed:', error.message);
      this.setState({ isResending: false });
      Alert.alert('Lỗi', error.message || 'Không thể gửi lại OTP');
    }
  };

  handleVerify = async () => {
    if (!this.state.isComplete) {
      return;
    }

    if (!this.state.currentSessionId) {
      Alert.alert('Lỗi', 'Không tìm thấy session ID');
      return;
    }

    const otpCode = this.state.otp.join('');
    console.log('[OTP] Verifying OTP:', otpCode, 'with sessionId:', this.state.currentSessionId);
    this.setState({ isVerifying: true });

    try {
      // Check if this is social login
      const isSocialLogin = this.props.isSocialLogin === 'true';

      if (isSocialLogin) {
        // Complete social login with phone verification
        const { provider, socialId, phoneNumber, role } = this.props;

        if (!provider || !socialId || !phoneNumber) {
          throw new Error('Thiếu thông tin đăng nhập');
        }

        await socialAuthService.completeSocialLogin(
          socialId,
          provider as 'google' | 'apple',
          phoneNumber,
          this.state.currentSessionId,
          otpCode
        );

        console.log('[OTP] Social login completed');
        this.setState({ isVerifying: false });

        // Navigate based on role
        const userRole = role || 'pregnant';

        // Save role to AsyncStorage
        await saveUserRole(userRole as 'pregnant' | 'family');
        console.log('[OTP] Saved role to AsyncStorage:', userRole);

        if (userRole === 'family') {
          // Vai trò Gia đình → Nhập số điện thoại mẹ bầu
          console.log('[OTP] Family role, navigating to family-phone');
          router.push('/family-phone');
        } else {
          // Vai trò Mẹ bầu (pregnant) → Nhập thông tin thai kỳ
          console.log('[OTP] Pregnant role, navigating to pregnancy-info');
          router.push('/pregnancy-info');
        }
      } else {
        // Normal registration flow
        const { phoneNumber, fullName, password, sessionId, role } = this.props;
        const userRole = role || 'pregnant';

        console.log('[OTP] Registering user with role:', userRole);

        // Save role to AsyncStorage
        await saveUserRole(userRole as 'pregnant' | 'family');
        console.log('[OTP] Saved role to AsyncStorage:', userRole);

        if (userRole === 'family') {
          // Vai trò Gia đình → Register ngay
          await authService.register({
            phone: phoneNumber,
            fullName: fullName,
            password: password,
            role: userRole,
            sessionId: sessionId,
            otp: otpCode,
          });

          console.log('[OTP] Family registration successful');
          this.setState({ isVerifying: false });

          // Navigate to family phone screen
          console.log('[OTP] Navigating to family-phone');
          router.replace('/family-phone');
        } else {
          // Vai trò Mẹ bầu → Verify OTP only, register later with pregnancy info
          await authService.verifyOTP({
            sessionId: this.state.currentSessionId,
            otp: otpCode,
          });

          console.log('[OTP] OTP verified, navigating to pregnancy-info');
          this.setState({ isVerifying: false });

          // Navigate to pregnancy info screen
          router.push({
            pathname: '/pregnancy-info',
            params: {
              phoneNumber: this.props.phoneNumber,
              fullName: this.props.fullName,
              password: this.props.password,
              sessionId: this.props.sessionId,
              role: this.props.role || 'pregnant', // Pass role to next screen
            },
          });
        }
      }
    } catch (error: any) {
      this.setState({ isVerifying: false });
      Alert.alert('Lỗi', error.message || 'Mã OTP không đúng');
    }
  };

  handleBack = () => {
    router.back();
  };

  render() {
    const { otp, activeIndex, isComplete, countdown, isVerifying, isResending } = this.state;
    const phoneNumber = this.props.phoneNumber || '0988***123';

    // Mask phone number: show first 4 and last 3 digits
    const maskedPhone = phoneNumber.length >= 7
      ? `${phoneNumber.slice(0, 4)}***${phoneNumber.slice(-3)}`
      : phoneNumber;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={OTPColors.white} />
        
        {/* Top Gradient Background */}
        <LinearGradient
          colors={OTPColors.topGradient as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.content}>
            {/* Title Section */}
            <View style={styles.titleSection}>
              <GradientText
                colors={OTPColors.gradient}
                style={styles.title}>
                Xác thực mã OTP
              </GradientText>
              <Text style={styles.subtitle}>
                Bạn hãy nhập mã OTP được gửi về SĐT{'\n'}{maskedPhone}
              </Text>
            </View>

            {/* OTP Input Section */}
            <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.otpSection}>
              {otp.map((digit, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.otpBox,
                    activeIndex === index && styles.otpBoxActive,
                    digit !== '' && styles.otpBoxFilled,
                  ]}>
                  <TextInput
                    ref={ref => {this.inputRefs[index] = ref}}
                    style={[
                      styles.otpInput,
                      digit !== '' && styles.otpInputFilled,
                    ]}
                    value={digit}
                    onChangeText={(value) => this.handleOTPChange(value, index)}
                    onKeyPress={(e) => this.handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                  />
                </View>
              ))}
            </Animated.View>

            {/* Action Section */}
            <Animated.View entering={FadeInDown.delay(600).duration(600)} style={styles.actionSection}>
              {/* Resend OTP */}
              <View style={styles.resendContainer}>
                <Text style={styles.resendText}>Bạn không nhận được mã OTP?</Text>
                <TouchableOpacity
                  onPress={this.handleResend}
                  disabled={countdown > 0 || isResending}>
                  <Text style={[
                    styles.resendButton,
                    (countdown > 0 || isResending) && styles.resendButtonDisabled,
                  ]}>
                    {isResending ? 'Đang gửi...' : countdown > 0 ? `Gửi lại (${countdown}s)` : 'Gửi lại'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Verify Button */}
              <TouchableOpacity
                onPress={this.handleVerify}
                disabled={!isComplete || isVerifying}
                style={[styles.verifyButton, (!isComplete || isVerifying) && styles.verifyButtonDisabled]}
                activeOpacity={0.8}>
                <LinearGradient
                  colors={(isComplete && !isVerifying ? OTPColors.gradient : [OTPColors.neutralDisabled, OTPColors.neutralDisabled]) as any}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.verifyGradient}>
                  {isVerifying ? (
                    <ActivityIndicator color={OTPColors.white} />
                  ) : (
                    <View style={styles.verifyButtonContent}>
                      <Ionicons
                        name="checkmark-circle"
                        size={scaleSize(24)}
                        color={OTPColors.white}
                      />
                      <Text style={[
                        styles.verifyButtonText,
                        !isComplete && styles.verifyButtonTextDisabled,
                      ]}>
                        Xác thực
                      </Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OTPColors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: scaleSize(59),
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.xxxl,
    alignItems: 'center',
  },
  titleSection: {
    gap: Spacing.sm,
    alignSelf: 'stretch',
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    lineHeight: FontSizes.xl * 1.2,
    letterSpacing: 0.15,
  },
  subtitle: {
    fontSize: FontSizes.base,
    fontWeight: '600',
    lineHeight: FontSizes.base * 1.6,
    color: OTPColors.neutralGray,
    alignSelf: 'stretch',
  },
  otpSection: {
    flexDirection: 'row',
    gap: Spacing.md,
    justifyContent: 'center',
  },
  otpBox: {
    width: scaleSize(32),
    paddingVertical: Spacing.xs,
    borderBottomWidth: 2,
    borderBottomColor: OTPColors.neutralBorder,
  },
  otpBoxActive: {
    borderBottomColor: OTPColors.primary,
  },
  otpBoxFilled: {
    borderBottomColor: OTPColors.primary,
  },
  otpInput: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    lineHeight: FontSizes.xxl * 1.25,
    textAlign: 'center',
    color: OTPColors.neutral,
    padding: 0,
  },
  otpInputFilled: {
    color: OTPColors.primary,
  },
  actionSection: {
    gap: Spacing.lg,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    alignSelf: 'stretch',
  },
  resendText: {
    fontSize: FontSizes.md,
    fontWeight: '400',
    lineHeight: FontSizes.md * 1.43,
    color: OTPColors.gray300,
  },
  resendButton: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    lineHeight: FontSizes.md * 1.43,
    letterSpacing: 0.1,
    color: OTPColors.primary,
  },
  resendButtonDisabled: {
    color: OTPColors.neutralGray,
  },
  verifyButton: {
    width: '100%',
  },
  verifyButtonDisabled: {
    opacity: 1,
  },
  verifyGradient: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scaleSize(8),
  },
  verifyButtonText: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    lineHeight: FontSizes.lg * 1.25,
    color: OTPColors.white,
  },
  verifyButtonTextDisabled: {
    color: OTPColors.neutral,
  },
});

