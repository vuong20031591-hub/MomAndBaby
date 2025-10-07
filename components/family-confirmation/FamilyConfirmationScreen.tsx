import {
  BorderRadius,
  FamilyConfirmationColors,
  FamilyConfirmationText,
  FontSizes,
  scaleSize,
  Spacing,
} from '@/constants/family-confirmation';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface FamilyConfirmationScreenProps {}

interface FamilyConfirmationScreenState {
  countdown: number;
}

// Gradient Text Component
const GradientText: React.FC<{ text: string; style: any }> = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>{text}</Text>
    }>
    <LinearGradient
      colors={FamilyConfirmationColors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

export class FamilyConfirmationScreen extends Component<
  FamilyConfirmationScreenProps,
  FamilyConfirmationScreenState
> {
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  constructor(props: FamilyConfirmationScreenProps) {
    super(props);
    this.state = {
      countdown: 9,
    };
  }

  componentDidMount() {
    this.startCountdown();
  }

  componentWillUnmount() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  startCountdown = () => {
    this.countdownInterval = setInterval(() => {
      this.setState((prevState) => {
        if (prevState.countdown <= 1) {
          if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
          }
          this.handleGoHome();
          return { countdown: 0 };
        }
        return { countdown: prevState.countdown - 1 };
      });
    }, 1000);
  };

  handleGoHome = () => {
    // Navigate to home screen (tabs)
    router.replace('/(tabs)' as any);
  };

  handleBackToLogin = () => {
    // Navigate to login screen
    router.push('/login');
  };

  render() {
    const { countdown } = this.state;

    return (
      <View style={styles.container}>
        {/* Top Gradient Background */}
        <LinearGradient
          colors={FamilyConfirmationColors.topGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        {/* Content */}
        <View style={styles.content}>
          {/* Success Icon */}
          <Image
            source={require('@/assets/images/family-confirmation/tick-circle.png')}
            style={styles.successIcon}
            resizeMode="contain"
          />

          {/* Text Content */}
          <View style={styles.textContent}>
            <GradientText text={FamilyConfirmationText.title} style={styles.title} />
            <Text style={styles.description}>{FamilyConfirmationText.description}</Text>
          </View>
        </View>

        {/* Home Button */}
        <TouchableOpacity
          onPress={this.handleGoHome}
          activeOpacity={0.8}
          style={styles.homeButtonContainer}>
          <LinearGradient
            colors={FamilyConfirmationColors.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.homeButton}>
            <Text style={styles.homeButtonText}>{FamilyConfirmationText.homeButton}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity
          style={styles.loginButton}
          onPress={this.handleBackToLogin}
          activeOpacity={0.8}>
          <Text style={styles.loginButtonText}>{FamilyConfirmationText.loginButton}</Text>
        </TouchableOpacity>

        {/* Countdown Text */}
        <View style={styles.countdownContainer}>
          <Text style={styles.countdown}>
            Hệ thống tự động vào trang chủ{'\n'}sau{' '}
            <Text style={styles.countdownNumber}>{countdown}</Text>
            {' '}giây
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FamilyConfirmationColors.white,
    position: 'relative',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  content: {
    position: 'absolute',
    top: scaleSize(186),
    left: scaleSize(16),
    width: scaleSize(360),
    alignItems: 'center',
    gap: Spacing.md,
  },
  successIcon: {
    width: scaleSize(80),
    height: scaleSize(80),
  },
  textContent: {
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: Spacing.xs,
  },
  title: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    textAlign: 'left',
    lineHeight: FontSizes.title * 1.2,
  },
  description: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: FamilyConfirmationColors.neutralMain,
    textAlign: 'center',
    lineHeight: FontSizes.body * 1.5,
    width: '100%',
  },
  homeButtonContainer: {
    position: 'absolute',
    top: scaleSize(426),
    left: scaleSize(16),
    width: scaleSize(361),
  },
  homeButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.md,
  },
  homeButtonText: {
    fontSize: FontSizes.subtitle,
    fontWeight: '600',
    color: FamilyConfirmationColors.white,
    lineHeight: FontSizes.subtitle * 1.25,
  },
  loginButton: {
    position: 'absolute',
    top: scaleSize(486),
    left: scaleSize(16),
    width: scaleSize(361),
    height: scaleSize(44),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.md,
    backgroundColor: FamilyConfirmationColors.neutralLight,
  },
  loginButtonText: {
    fontSize: FontSizes.subtitle,
    fontWeight: '600',
    color: FamilyConfirmationColors.neutralMain,
    lineHeight: FontSizes.subtitle * 1.25,
  },
  countdownContainer: {
    position: 'absolute',
    top: scaleSize(546),
    left: scaleSize(16),
    width: scaleSize(361),
    height: scaleSize(48),
  },
  countdown: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: FamilyConfirmationColors.neutralMain,
    textAlign: 'center',
    lineHeight: FontSizes.body * 1.5,
  },
  countdownNumber: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    color: FamilyConfirmationColors.primaryMain,
    lineHeight: FontSizes.body * 1.5,
  },
});

