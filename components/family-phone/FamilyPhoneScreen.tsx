/**
 * FamilyPhoneScreen Component
 * Màn hình nhập số điện thoại mẹ bầu (cho vai trò Gia đình)
 */

import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FamilyPhoneColors,
    FontSizes,
    scaleSize,
    Spacing,
} from '@/constants/family-phone';
import { familyService } from '@/services';
import { saveUserRole } from '@/utils/role-storage';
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
import { GradientText } from '../otp/GradientText';

interface FamilyPhoneState {
  phoneNumber: string;
  error: string;
  isSearching: boolean;
}

export class FamilyPhoneScreen extends Component<{}, FamilyPhoneState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      phoneNumber: '',
      error: '',
      isSearching: false,
    };
  }

  validatePhoneNumber = (): boolean => {
    const { phoneNumber } = this.state;
    
    if (!phoneNumber.trim()) {
      this.setState({ error: 'Vui lòng nhập số điện thoại' });
      return false;
    }
    
    // Vietnamese phone number validation (10 digits, starts with 0)
    const phoneRegex = /^0[0-9]{9}$/;
    if (!phoneRegex.test(phoneNumber)) {
      this.setState({ error: 'Số điện thoại không hợp lệ' });
      return false;
    }
    
    this.setState({ error: '' });
    return true;
  };

  handleSubmit = async () => {
    if (!this.validatePhoneNumber()) {
      return;
    }

    const phoneNumber = this.state.phoneNumber;
    console.log('[FamilyPhone] Searching for mother account:', phoneNumber);

    this.setState({ isSearching: true, error: '' });

    try {
      // Save role to AsyncStorage
      await saveUserRole('family');
      console.log('[FamilyPhone] Saved role to AsyncStorage: family');

      // Call API to search for mother
      const mother = await familyService.searchMother(phoneNumber);
      console.log('[FamilyPhone] Mother found:', mother);

      this.setState({ isSearching: false });

      // Account found - navigate to find mother account screen
      router.push({
        pathname: '/find-mother-account',
        params: {
          phoneNumber: phoneNumber,
          motherId: mother.id,
          motherName: mother.name,
          motherAvatar: mother.avatar || '',
        },
      });
    } catch (error: any) {
      this.setState({ isSearching: false });

      // Debug: Log error details
      console.log('[FamilyPhone] Error object:', error);
      console.log('[FamilyPhone] Error message:', error.message);
      console.log('[FamilyPhone] Error string:', String(error));

      // Check if error is "Mother not found" (case insensitive)
      const errorMessage = String(error.message || error).toLowerCase();
      if (errorMessage.includes('không tìm thấy') || 
          errorMessage.includes('not found') || 
          errorMessage.includes('404')) {
        // Account not found - navigate to not found screen
        console.log('[FamilyPhone] Mother not found, navigating to not-found-account');
        router.push('/not-found-account');
      } else {
        // Other errors - show alert
        console.error('[FamilyPhone] Error searching mother:', error);
        Alert.alert(
          'Lỗi',
          error.message || 'Không thể tìm kiếm tài khoản. Vui lòng thử lại.',
          [{ text: 'OK' }]
        );
      }
    }
  };

  handleBack = () => {
    router.back();
  };

  render() {
    const { phoneNumber, error, isSearching } = this.state;
    const isValid = phoneNumber.length >= 10;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={FamilyPhoneColors.white} />
        
        {/* Top Gradient Background */}
        <LinearGradient
          colors={FamilyPhoneColors.topGradient}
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
                colors={FamilyPhoneColors.gradient}
                style={styles.title}>
                Nhập số điện thoại mẹ bầu
              </GradientText>
              <Text style={styles.subtitle}>
                Để đồng hành cùng mẹ bầu, vui lòng nhập số điện thoại mà mẹ bầu đã đăng ký.{'\n'}
                Chúng tôi sẽ gửi yêu cầu xác nhận để mẹ bầu đồng ý kết nối.
              </Text>
            </View>

            {/* Phone Input */}
            <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.inputSection}>
              <View style={[styles.inputContainer, error && styles.inputContainerError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Số điện thoại mẹ bầu"
                  placeholderTextColor={FamilyPhoneColors.neutral}
                  value={phoneNumber}
                  onChangeText={(text) => this.setState({ phoneNumber: text, error: '' })}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </Animated.View>

            {/* Submit Button */}
            <Animated.View entering={FadeInDown.delay(600).duration(600)} style={styles.buttonSection}>
              <TouchableOpacity
                onPress={this.handleSubmit}
                disabled={!isValid || isSearching}
                style={[styles.submitButton, (!isValid || isSearching) && styles.submitButtonDisabled]}
                activeOpacity={0.8}>
                <LinearGradient
                  colors={isValid && !isSearching ? FamilyPhoneColors.gradient : ['#CCCCCC', '#CCCCCC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitGradient}>
                  {isSearching ? (
                    <ActivityIndicator color={FamilyPhoneColors.white} />
                  ) : (
                    <Text style={styles.submitButtonText}>Gửi yêu cầu</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Note */}
            <Animated.View entering={FadeInDown.delay(800).duration(600)} style={styles.noteSection}>
              <Text style={styles.noteText}>
                Thông tin của bạn và mẹ bầu được bảo mật.{'\n'}
                Chỉ khi mẹ bầu đồng ý, bạn mới có thể xem thông tin thai kỳ.
              </Text>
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
    backgroundColor: FamilyPhoneColors.white,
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
    paddingBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  titleSection: {
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    lineHeight: FontSizes.xl * 1.2,
    letterSpacing: 0.15,
  },
  subtitle: {
    fontSize: FontSizes.md,
    fontWeight: '400',
    lineHeight: FontSizes.md * 1.5,
    color: FamilyPhoneColors.neutral,
  },
  inputSection: {
    gap: Spacing.sm,
  },
  inputContainer: {
    backgroundColor: FamilyPhoneColors.neutralLight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    height: scaleSize(56),
    justifyContent: 'center',
  },
  inputContainerError: {
    borderWidth: 1,
    borderColor: FamilyPhoneColors.primary,
  },
  input: {
    fontSize: FontSizes.md,
    fontWeight: '400',
    color: FamilyPhoneColors.black,
  },
  errorText: {
    fontSize: FontSizes.sm,
    fontWeight: '400',
    color: FamilyPhoneColors.primary,
  },
  buttonSection: {
    marginTop: Spacing.sm,
  },
  submitButton: {
    width: '100%',
  },
  submitButtonDisabled: {
    opacity: 1,
  },
  submitGradient: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    lineHeight: FontSizes.md * 1.25,
    color: FamilyPhoneColors.white,
  },
  noteSection: {
    marginTop: Spacing.lg,
  },
  noteText: {
    fontSize: FontSizes.sm,
    fontWeight: '400',
    lineHeight: FontSizes.sm * 1.43,
    color: FamilyPhoneColors.neutral,
  },
});

