/**
 * LoginScreen Component
 * Màn hình đăng nhập
 */

import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FontSizes,
    LoginColors,
    LoginText,
    scaleSize
} from '@/constants/login';
import { getUserRole } from '@/utils/role-storage';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AppleIcon, EyeIcon, EyeSlashIcon, GoogleIcon } from './Icons';

// Gradient Text Component
const GradientText: React.FC<{ text: string; style: any }> = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>{text}</Text>
    }>
    <LinearGradient
      colors={LoginColors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

// Tick Square Icon Component (Selected)
const TickSquareIcon: React.FC<{ selected: boolean }> = ({ selected }) => (
  <Svg width={scaleSize(20)} height={scaleSize(20)} viewBox="0 0 20 20" fill="none">
    <Path
      d="M1.67 1.67H18.33V18.34H1.67V1.67Z"
      fill={selected ? '#1877F2' : 'transparent'}
      stroke={selected ? '#1877F2' : LoginColors.neutralBorder}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {selected && (
      <Path
        d="M5.83 10L8.75 12.92L14.17 7.5"
        stroke={LoginColors.white}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </Svg>
);

interface LoginScreenState {
  phoneNumber: string;
  password: string;
  rememberPassword: boolean;
  showPassword: boolean;
}

export class LoginScreen extends Component<{}, LoginScreenState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      phoneNumber: '',
      password: '',
      rememberPassword: false,
      showPassword: false,
    };
  }

  handleBack = () => {
    router.back();
  };

  handleLogin = () => {
    console.log('Login:', this.state.phoneNumber, this.state.password);
    // TODO: Call API to login
    // After successful login, navigate to home
    router.replace('/(tabs)' as any);
  };

  handleGoogleLogin = async () => {
    console.log('Google login');
    // TODO: Call Google login API

    // Get user role from storage
    const role = await getUserRole();

    // If user already has account, go to home
    // Otherwise, navigate to social-phone screen to complete profile
    const hasCompletedProfile = false; // TODO: Check from API

    if (hasCompletedProfile) {
      router.replace('/(tabs)' as any);
    } else {
      router.push({
        pathname: '/social-phone',
        params: { role: role || 'pregnant' },
      });
    }
  };

  handleAppleLogin = async () => {
    console.log('Apple login');
    // TODO: Call Apple login API

    // Get user role from storage
    const role = await getUserRole();

    // If user already has account, go to home
    // Otherwise, navigate to social-phone screen to complete profile
    const hasCompletedProfile = false; // TODO: Check from API

    if (hasCompletedProfile) {
      router.replace('/(tabs)' as any);
    } else {
      router.push({
        pathname: '/social-phone',
        params: { role: role || 'pregnant' },
      });
    }
  };

  handleForgotPassword = () => {
    console.log('Forgot password');
    // TODO: Navigate to forgot password screen
  };

  handleSignup = () => {
    router.push('/signup');
  };

  toggleRememberPassword = () => {
    this.setState({ rememberPassword: !this.state.rememberPassword });
  };

  toggleShowPassword = () => {
    this.setState({ showPassword: !this.state.showPassword });
  };

  render() {
    const { phoneNumber, password, rememberPassword, showPassword } = this.state;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={LoginColors.white} />

        {/* Top Gradient Background */}
        <LinearGradient
          colors={LoginColors.topGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />
        </View>

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Title Section */}
          <View style={styles.titleSection}>
            <GradientText text={LoginText.title} style={styles.title} />
            <Text style={styles.description}>{LoginText.description}</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            {/* Phone Number Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder={LoginText.phoneLabel}
                placeholderTextColor={LoginColors.neutralMain}
                value={phoneNumber}
                onChangeText={(text) => this.setState({ phoneNumber: text })}
                keyboardType="phone-pad"
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder={LoginText.passwordLabel}
                placeholderTextColor={LoginColors.neutralMain}
                value={password}
                onChangeText={(text) => this.setState({ password: text })}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={this.toggleShowPassword}
                activeOpacity={0.7}>
                {showPassword ? (
                  <EyeIcon size={scaleSize(24)} color={LoginColors.neutralMain} />
                ) : (
                  <EyeSlashIcon size={scaleSize(24)} color={LoginColors.neutralMain} />
                )}
              </TouchableOpacity>
            </View>

            {/* Remember Password & Forgot Password */}
            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberContainer}
                onPress={this.toggleRememberPassword}
                activeOpacity={0.7}>
                <TickSquareIcon selected={rememberPassword} />
                <Text style={styles.rememberText}>{LoginText.rememberPassword}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={this.handleForgotPassword} activeOpacity={0.7}>
                <Text style={styles.forgotText}>{LoginText.forgotPassword}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Button Section */}
          <View style={styles.buttonSection}>
            {/* Login Button */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={this.handleLogin}
              activeOpacity={0.8}>
              <LinearGradient
                colors={LoginColors.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}>
                <Text style={styles.loginButtonText}>{LoginText.loginButton}</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{LoginText.orLoginWith}</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google Button */}
            <TouchableOpacity
              style={styles.googleButton}
              onPress={this.handleGoogleLogin}
              activeOpacity={0.8}>
              <GoogleIcon size={scaleSize(24)} />
              <Text style={styles.googleButtonText}>{LoginText.googleButton}</Text>
            </TouchableOpacity>

            {/* Apple Button */}
            <TouchableOpacity
              style={styles.appleButton}
              onPress={this.handleAppleLogin}
              activeOpacity={0.8}>
              <AppleIcon size={scaleSize(28)} />
              <Text style={styles.appleButtonText}>{LoginText.appleButton}</Text>
            </TouchableOpacity>
          </View>

          {/* Privacy Text */}
          <Text style={styles.privacyText}>{LoginText.privacyText}</Text>

          {/* Signup Link */}
          <View style={styles.signupContainer}>
            <Text style={styles.noAccountText}>{LoginText.noAccount}</Text>
            <TouchableOpacity onPress={this.handleSignup} activeOpacity={0.7}>
              <Text style={styles.signupText}>{LoginText.signupLink}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: LoginColors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  header: {
    position: 'absolute',
    top: scaleSize(59),
    left: scaleSize(16),
    right: scaleSize(16),
    zIndex: 10,
  },
  scrollView: {
    flex: 1,
    marginTop: scaleSize(123),
  },
  scrollContent: {
    paddingHorizontal: scaleSize(16),
    paddingBottom: scaleSize(40),
    gap: scaleSize(24),
  },
  titleSection: {
    gap: scaleSize(8),
  },
  title: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    lineHeight: FontSizes.title * 1.2,
    textAlign: 'left',
  },
  description: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    lineHeight: FontSizes.body * 1.5,
    color: LoginColors.neutralMain,
    textAlign: 'left',
  },
  formSection: {
    gap: scaleSize(16),
  },
  inputContainer: {
    backgroundColor: LoginColors.neutralLight,
    borderRadius: BorderRadius.sm,
    padding: scaleSize(16),
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: LoginColors.neutralMain,
  },
  passwordInput: {
    paddingRight: scaleSize(32),
  },
  eyeIcon: {
    position: 'absolute',
    right: scaleSize(16),
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
  },
  rememberText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '400',
    color: LoginColors.neutralMain,
  },
  forgotText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '400',
    color: LoginColors.neutralMain,
  },
  buttonSection: {
    gap: scaleSize(16),
  },
  loginButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  gradientButton: {
    paddingVertical: scaleSize(16),
    paddingHorizontal: scaleSize(32),
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: FontSizes.button,
    fontWeight: '600',
    color: LoginColors.white,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(16),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: LoginColors.neutralBorder,
  },
  dividerText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '400',
    color: LoginColors.neutralMain,
  },
  googleButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(12),
    paddingVertical: scaleSize(14),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.sm,
    borderWidth: 1.5,
    borderColor: LoginColors.neutralBorder,
    backgroundColor: LoginColors.white,
  },
  googleButtonText: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: LoginColors.black,
  },
  appleButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(12),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.sm,
    backgroundColor: LoginColors.black,
  },
  appleButtonText: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: LoginColors.white,
  },
  privacyText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '400',
    color: LoginColors.neutralText,
    textAlign: 'center',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: scaleSize(4),
  },
  noAccountText: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: LoginColors.neutralText,
  },
  signupText: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: LoginColors.primaryMain,
  },
});

export default LoginScreen;

