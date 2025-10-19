/**
 * PregnancyInfoScreen Component
 * Màn hình nhập thông tin thai kỳ (cho vai trò Mẹ bầu)
 */

import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FontSizes,
    PregnancyInfoColors,
    scaleSize,
    Spacing,
} from '@/constants/pregnancy-info';
import { authService } from '@/services';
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
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { GradientText } from '../otp/GradientText';
import { CustomDatePicker } from './CustomDatePicker';

// Calendar Icon
const CalendarIcon: React.FC<{ size?: number; color?: string }> = ({ 
  size = 24, 
  color = '#0D0D0D' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path 
      d="M8 2v3M16 2v3M3.5 9.09h17M21 8.5V17c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5z" 
      stroke={color} 
      strokeWidth="1.5" 
      strokeMiterlimit="10" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <Path 
      d="M15.695 13.7h.009M15.695 16.7h.009M11.995 13.7h.01M11.995 16.7h.01M8.294 13.7h.01M8.294 16.7h.01" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </Svg>
);

// Help Icon
const HelpIcon: React.FC<{ size?: number; color?: string }> = ({ 
  size = 16, 
  color = '#1877F2' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <Circle 
      cx="8" 
      cy="8" 
      r="6.67" 
      stroke={color} 
      strokeWidth="1"
    />
    <Path 
      d="M8 11.33V8M8 5.33h.007" 
      stroke={color} 
      strokeWidth="1" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </Svg>
);

interface PregnancyInfoState {
  conceptionDate: Date | null;
  dueDate: Date | null;
  showConceptionPicker: boolean;
  showDuePicker: boolean;
  isRegistering: boolean;
}

interface PregnancyInfoProps {
  phoneNumber?: string;
  fullName?: string;
  password?: string;
  sessionId?: string;
  role?: 'pregnant' | 'family';
}

export class PregnancyInfoScreen extends Component<PregnancyInfoProps, PregnancyInfoState> {
  constructor(props: PregnancyInfoProps) {
    super(props);
    
    // Guard: Family role should not access this screen
    if (props.role === 'family') {
      console.warn('[PregnancyInfo] Family role detected, redirecting to /family-phone');
      router.replace('/family-phone');
      // Set dummy state to prevent errors
      this.state = {
        conceptionDate: null,
        dueDate: new Date(),
        showConceptionPicker: false,
        showDuePicker: false,
        isRegistering: false,
      };
      return;
    }
    
    console.log('[PregnancyInfo] Component constructed with props:', {
      hasPhoneNumber: !!props.phoneNumber,
      hasFullName: !!props.fullName,
      role: props.role || 'pregnant',
      hasPassword: !!props.password,
      hasSessionId: !!props.sessionId,
    });
    this.state = {
      conceptionDate: null,
      dueDate: null,
      showConceptionPicker: false,
      showDuePicker: false,
      isRegistering: false,
    };
  }

  componentDidMount() {
    console.log('[PregnancyInfo] Component mounted');
  }

  componentWillUnmount() {
    console.log('[PregnancyInfo] Component will unmount');
  }

  formatDate = (date: Date | null): string => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  handleConceptionDateConfirm = (selectedDate: Date) => {
    console.log('[PregnancyInfo] Conception date confirmed:', selectedDate);
    this.setState({
      conceptionDate: selectedDate,
      showConceptionPicker: false
    });
  };

  handleConceptionDateCancel = () => {
    console.log('[PregnancyInfo] Conception date picker cancelled');
    this.setState({ showConceptionPicker: false });
  };

  handleDueDateConfirm = (selectedDate: Date) => {
    console.log('[PregnancyInfo] Due date confirmed:', selectedDate);
    this.setState({
      dueDate: selectedDate,
      showDuePicker: false
    });
  };

  handleDueDateCancel = () => {
    console.log('[PregnancyInfo] Due date picker cancelled');
    this.setState({ showDuePicker: false });
  };

  /**
   * Kiểm tra năm nhuận
   */
  isLeapYear = (year: number): boolean => {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  };

  /**
   * Tính số ngày trong tháng (có xét năm nhuận)
   */
  getDaysInMonth = (month: number, year: number): number => {
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    if (month === 2 && this.isLeapYear(year)) {
      return 29; // Tháng 2 năm nhuận có 29 ngày
    }

    return daysInMonth[month - 1];
  };

  /**
   * Tính ngày dự sinh từ ngày thụ thai
   * Công thức: Ngày thụ thai + 280 ngày (9 tháng 10 ngày)
   */
  handleCalculateDueDate = () => {
    console.log('[PregnancyInfo] handleCalculateDueDate called');
    const { conceptionDate } = this.state;

    // Kiểm tra user đã nhập ngày thụ thai chưa
    if (!conceptionDate) {
      console.log('[PregnancyInfo] No conception date, showing alert');
      Alert.alert(
        'Thông báo',
        'Vui lòng nhập ngày thụ thai trước để tính ngày dự sinh.',
        [{ text: 'OK', onPress: () => console.log('[PregnancyInfo] Alert dismissed') }]
      );
      return;
    }

    console.log('[PregnancyInfo] Conception date:', conceptionDate);

    // Tính ngày dự sinh = ngày thụ thai + 280 ngày
    const PREGNANCY_DAYS = 280;

    let day = conceptionDate.getDate();
    let month = conceptionDate.getMonth() + 1; // getMonth() trả về 0-11
    let year = conceptionDate.getFullYear();

    console.log('[PregnancyInfo] Starting calculation from:', { day, month, year });

    // Cộng 280 ngày
    let remainingDays = PREGNANCY_DAYS;

    while (remainingDays > 0) {
      const daysInCurrentMonth = this.getDaysInMonth(month, year);
      const daysLeftInMonth = daysInCurrentMonth - day;

      if (remainingDays <= daysLeftInMonth) {
        // Đủ ngày trong tháng hiện tại
        day += remainingDays;
        remainingDays = 0;
      } else {
        // Chuyển sang tháng tiếp theo
        remainingDays -= (daysLeftInMonth + 1);
        day = 1;
        month++;

        if (month > 12) {
          month = 1;
          year++;
        }
      }
    }

    // Tạo Date object cho ngày dự sinh
    const calculatedDueDate = new Date(year, month - 1, day);
    console.log('[PregnancyInfo] Calculated due date:', calculatedDueDate);

    // Cập nhật state
    this.setState({ dueDate: calculatedDueDate }, () => {
      console.log('[PregnancyInfo] State updated, dueDate:', this.state.dueDate);
    });

    // Thông báo cho user
    Alert.alert(
      'Tính toán thành công',
      `Ngày dự sinh của bạn là: ${this.formatDate(calculatedDueDate)}`,
      [{
        text: 'OK',
        onPress: () => console.log('[PregnancyInfo] Success alert dismissed, NO NAVIGATION')
      }]
    );

    console.log('[PregnancyInfo] handleCalculateDueDate completed, NO NAVIGATION');
  };

  handleContinue = async () => {
    console.log('[PregnancyInfo] ========== handleContinue called ==========');
    console.log('[PregnancyInfo] Current state:', {
      dueDate: this.state.dueDate,
      conceptionDate: this.state.conceptionDate,
    });
    console.log('[PregnancyInfo] Props:', {
      phoneNumber: this.props.phoneNumber,
      fullName: this.props.fullName,
      hasPassword: !!this.props.password,
      hasSessionId: !!this.props.sessionId,
    });

    if (!this.state.dueDate) {
      console.log('[PregnancyInfo] No due date, showing alert');
      Alert.alert('Lỗi', 'Vui lòng chọn ngày dự sinh');
      return;
    }

    this.setState({ isRegistering: true });

    // Check if this is registration flow or update flow
    const isRegistrationFlow = !!(this.props.phoneNumber && this.props.fullName && this.props.password && this.props.sessionId);
    console.log('[PregnancyInfo] Flow type:', isRegistrationFlow ? 'REGISTRATION' : 'UPDATE');

    try {
      if (isRegistrationFlow) {
        // REGISTRATION FLOW: User is registering for the first time
        console.log('[PregnancyInfo] Starting registration...');

        // Calculate current week
        const today = new Date();
        const dueDate = this.state.dueDate;
        const totalDays = 280; // 40 weeks
        const daysPassed = Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        const currentWeek = Math.max(1, Math.min(40, Math.floor((totalDays - daysPassed) / 7)));

        const registerData = {
          phone: this.props.phoneNumber!,
          password: this.props.password!,
          fullName: this.props.fullName!,
          role: (this.props.role || 'pregnant') as 'pregnant' | 'family',
          sessionId: this.props.sessionId!,
          pregnancyInfo: {
            dueDate: this.state.dueDate,
            currentWeek,
            babyName: '',
          },
        };

        console.log('[PregnancyInfo] Register data:', JSON.stringify(registerData, null, 2));

        // Register user
        console.log('[PregnancyInfo] Calling authService.register...');
        await authService.register(registerData);
        console.log('[PregnancyInfo] Registration successful!');

        // Save role to AsyncStorage
        await saveUserRole(registerData.role);
        console.log('[PregnancyInfo] Saved role to AsyncStorage:', registerData.role);

        this.setState({ isRegistering: false });

        // Navigate to home
        console.log('[PregnancyInfo] Navigating to /(tabs)...');
        router.replace('/(tabs)');
        console.log('[PregnancyInfo] Navigation completed');
      } else {
        // UPDATE FLOW: User is already logged in, just updating pregnancy info
        console.log('[PregnancyInfo] ========== UPDATE FLOW ==========');
        console.log('[PregnancyInfo] Updating pregnancy info...');

        const { motherService } = require('@/services');

        const updateData = {
          dueDate: this.state.dueDate.toISOString(),
          conceptionDate: this.state.conceptionDate?.toISOString(),
        };

        console.log('[PregnancyInfo] Update data:', JSON.stringify(updateData, null, 2));

        // Update pregnancy info
        console.log('[PregnancyInfo] Calling motherService.updatePregnancyInfo...');
        const result = await motherService.updatePregnancyInfo(updateData);
        console.log('[PregnancyInfo] Update successful! Result:', JSON.stringify(result, null, 2));

        this.setState({ isRegistering: false });

        // Show success message
        Alert.alert(
          'Thành công',
          'Thông tin thai kỳ đã được cập nhật!',
          [
            {
              text: 'OK',
              onPress: () => {
                console.log('[PregnancyInfo] Navigating to /(tabs)...');
                router.replace('/(tabs)');
              }
            }
          ]
        );
      }
    } catch (error: any) {
      this.setState({ isRegistering: false });
      console.error('[PregnancyInfo] Error:', error);

      // Show detailed error message
      const errorMessage = error.message || 'Không thể lưu thông tin. Vui lòng thử lại.';
      Alert.alert('Lỗi', errorMessage);
    }
  };

  handleBack = () => {
    router.back();
  };

  render() {
    const { conceptionDate, dueDate, showConceptionPicker, showDuePicker, isRegistering } = this.state;
    // Only dueDate is required, conceptionDate is optional
    const isValid = !!dueDate;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={PregnancyInfoColors.white} />
        
        {/* Top Gradient Background */}
        <LinearGradient
          colors={PregnancyInfoColors.topGradient}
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
                colors={PregnancyInfoColors.gradient}
                style={styles.title}>
                Giúp TenApp đồng hành cùng mẹ
              </GradientText>
              <Text style={styles.subtitle}>
                Bằng cách trả lời câu hỏi dưới đây, TenApp sẽ xây dựng nội dung phù hợp nhất cho mẹ!
              </Text>
            </View>

            {/* Due Date Section */}
            <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.dateSection}>
              <Text style={styles.label}>Ngày dự sinh</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => this.setState({ showDuePicker: true })}>
                <Text style={[styles.dateText, dueDate && styles.dateTextFilled]}>
                  {this.formatDate(dueDate) || 'dd/mm/yyyy'}
                </Text>
                <CalendarIcon size={scaleSize(24)} />
              </TouchableOpacity>

              {/* Due Date Picker */}
              <CustomDatePicker
                visible={showDuePicker}
                date={dueDate}
                title="Chọn ngày dự sinh"
                onConfirm={this.handleDueDateConfirm}
                onCancel={this.handleDueDateCancel}
              />
              
              {/* Calculate Due Date Link */}
              <TouchableOpacity 
                style={styles.calculateLink}
                onPress={this.handleCalculateDueDate}>
                <HelpIcon size={scaleSize(16)} />
                <Text style={styles.calculateText}>Tính ngày dự sinh</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Conception Date Section */}
            <Animated.View entering={FadeInDown.delay(600).duration(600)} style={styles.dateSection}>
              <Text style={styles.label}>Ngày thụ thai</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => this.setState({ showConceptionPicker: true })}>
                <Text style={[styles.dateText, conceptionDate && styles.dateTextFilled]}>
                  {this.formatDate(conceptionDate) || 'dd/mm/yyyy'}
                </Text>
                <CalendarIcon size={scaleSize(24)} />
              </TouchableOpacity>

              {/* Conception Date Picker */}
              <CustomDatePicker
                visible={showConceptionPicker}
                date={conceptionDate}
                title="Chọn ngày thụ thai"
                onConfirm={this.handleConceptionDateConfirm}
                onCancel={this.handleConceptionDateCancel}
              />
            </Animated.View>

            {/* Continue Button */}
            <Animated.View entering={FadeInDown.delay(800).duration(600)} style={styles.buttonSection}>
              <TouchableOpacity
                onPress={this.handleContinue}
                disabled={!isValid || isRegistering}
                style={[styles.continueButton, (!isValid || isRegistering) && styles.continueButtonDisabled]}
                activeOpacity={0.8}>
                <LinearGradient
                  colors={isValid && !isRegistering ? PregnancyInfoColors.gradient : ['#CCCCCC', '#CCCCCC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.continueGradient}>
                  {isRegistering ? (
                    <ActivityIndicator color={PregnancyInfoColors.white} />
                  ) : (
                    <Text style={styles.continueButtonText}>Tiếp tục</Text>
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
    backgroundColor: PregnancyInfoColors.white,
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
    color: PregnancyInfoColors.neutral,
  },
  dateSection: {
    gap: scaleSize(14),
  },
  label: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    lineHeight: FontSizes.md * 1.5,
    letterSpacing: 0.15,
    color: PregnancyInfoColors.black,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: PregnancyInfoColors.neutralLight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    height: scaleSize(56),
  },
  dateText: {
    fontSize: FontSizes.md,
    fontWeight: '400',
    lineHeight: FontSizes.md * 1.5,
    color: PregnancyInfoColors.neutral,
  },
  dateTextFilled: {
    color: PregnancyInfoColors.black,
  },
  calculateLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  calculateText: {
    fontSize: FontSizes.sm,
    fontWeight: '400',
    lineHeight: FontSizes.sm * 1.43,
    color: PregnancyInfoColors.blue,
  },
  buttonSection: {
    marginTop: Spacing.sm,
  },
  continueButton: {
    width: '100%',
  },
  continueButtonDisabled: {
    opacity: 1,
  },
  continueGradient: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    lineHeight: FontSizes.md * 1.25,
    color: PregnancyInfoColors.white,
  },
});

