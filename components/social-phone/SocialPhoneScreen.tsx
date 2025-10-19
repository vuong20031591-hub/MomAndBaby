/**
 * SocialPhoneScreen Component
 * Màn hình nhập số điện thoại sau khi đăng nhập bằng Google/Apple
 */

import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FontSizes,
    scaleSize,
    SocialPhoneColors,
    SocialPhoneText
} from '@/constants/social-phone';
import { authService } from '@/services';
import { saveUserRole } from '@/utils/role-storage';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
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

// Gradient Text Component
const GradientText: React.FC<{ text: string; style: any }> = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>{text}</Text>
    }>
    <LinearGradient
      colors={SocialPhoneColors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

interface SocialPhoneScreenProps {
  role?: string;
  provider?: 'google' | 'apple';
  socialId?: string;
  name?: string;
  email?: string;
  avatar?: string;
}

interface SocialPhoneScreenState {
  phoneNumber: string;
  isLoading: boolean;
}

export class SocialPhoneScreen extends Component<SocialPhoneScreenProps, SocialPhoneScreenState> {
  constructor(props: SocialPhoneScreenProps) {
    super(props);
    this.state = {
      phoneNumber: '',
      isLoading: false,
    };
  }

  handleBack = () => {
    router.back();
  };

  handleSubmit = async () => {
    const { phoneNumber, isLoading } = this.state;
    const { role, provider, socialId, name, email, avatar } = this.props;

    if (isLoading) return;

    // Validate phone number
    if (!phoneNumber.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập số điện thoại');
      return;
    }

    if (phoneNumber.trim().length !== 10) {
      Alert.alert('Thông báo', 'Số điện thoại phải có 10 chữ số');
      return;
    }

    try {
      this.setState({ isLoading: true });

      console.log('[SocialPhone] Sending OTP to:', phoneNumber);

      // Save role to AsyncStorage
      const userRole = role || 'pregnant';
      await saveUserRole(userRole as 'pregnant' | 'family');
      console.log('[SocialPhone] Saved role to AsyncStorage:', userRole);

      // Send OTP
      const result = await authService.sendOTP({
        phone: phoneNumber,
        purpose: 'register',
      });

      console.log('[SocialPhone] OTP sent successfully:', result);
      this.setState({ isLoading: false });

      // Navigate to OTP screen with social login params
      router.push({
        pathname: '/otp',
        params: {
          phoneNumber: phoneNumber,
          role: role || 'pregnant',
          sessionId: result.sessionId,
          isSocialLogin: 'true',
          provider: provider || '',
          socialId: socialId || '',
          name: name || '',
          email: email || '',
          avatar: avatar || '',
        },
      });
    } catch (error: any) {
      console.error('[SocialPhone] OTP send error:', error);
      this.setState({ isLoading: false });
      Alert.alert('Lỗi', error.message || 'Không thể gửi mã OTP');
    }
  };

  render() {
    const { phoneNumber, isLoading } = this.state;
    const { role } = this.props;
    const description = role === 'family'
      ? SocialPhoneText.familyDescription
      : SocialPhoneText.pregnantDescription;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={SocialPhoneColors.white} />

        {/* Top Gradient Background */}
        <LinearGradient
          colors={SocialPhoneColors.topGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Form Section */}
          <View style={styles.formSection}>
            {/* Title Section */}
            <View style={styles.titleSection}>
              <GradientText text={SocialPhoneText.title} style={styles.title} />
              <Text style={styles.subtitle}>{SocialPhoneText.subtitle}</Text>
            </View>

            {/* Phone Number Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder={SocialPhoneText.phoneLabel}
                placeholderTextColor={SocialPhoneColors.neutralMain}
                value={phoneNumber}
                onChangeText={(text) => this.setState({ phoneNumber: text })}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
              onPress={this.handleSubmit}
              activeOpacity={0.8}
              disabled={isLoading}>
              <LinearGradient
                colors={SocialPhoneColors.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}>
                {isLoading ? (
                  <ActivityIndicator color={SocialPhoneColors.white} />
                ) : (
                  <Text style={styles.submitButtonText}>{SocialPhoneText.submitButton}</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <Text style={styles.description}>{description}</Text>
        </ScrollView>
      </View>
    );
  }
}

// Wrapper component to use hooks
export default function SocialPhoneScreenWrapper() {
  const params = useLocalSearchParams();
  const role = params.role as string | undefined;
  const provider = params.provider as 'google' | 'apple' | undefined;
  const socialId = params.socialId as string | undefined;
  const name = params.name as string | undefined;
  const email = params.email as string | undefined;
  const avatar = params.avatar as string | undefined;

  return (
    <SocialPhoneScreen
      role={role}
      provider={provider}
      socialId={socialId}
      name={name}
      email={email}
      avatar={avatar}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SocialPhoneColors.white,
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
  },
  formSection: {
    gap: scaleSize(24),
    marginBottom: scaleSize(24),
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
  subtitle: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    lineHeight: FontSizes.body * 1.5,
    color: SocialPhoneColors.neutralMain,
    textAlign: 'left',
  },
  inputContainer: {
    backgroundColor: SocialPhoneColors.neutralLight,
    borderRadius: BorderRadius.sm,
    padding: scaleSize(16),
  },
  input: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: SocialPhoneColors.neutralMain,
  },
  submitButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  gradientButton: {
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(16),
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: FontSizes.button,
    fontWeight: '600',
    color: SocialPhoneColors.white,
  },
  description: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    lineHeight: FontSizes.body * 1.5,
    color: SocialPhoneColors.neutralMain,
  },
});

