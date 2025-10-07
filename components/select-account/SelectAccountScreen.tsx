/**
 * SelectAccountScreen Component
 * Màn hình chọn loại tài khoản
 */

import {
  ACCOUNT_OPTIONS,
  scaleSize,
  SelectAccountColors
} from '@/constants/select-account';
import type { AccountType } from '@/types/select-account';
import { saveUserRole } from '@/utils/role-storage';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AccountCard } from './AccountCard';

interface SelectAccountScreenState {
  selectedAccount: AccountType | null;
}

export class SelectAccountScreen extends Component<{}, SelectAccountScreenState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      selectedAccount: null,
    };
  }

  handleSelectAccount = (accountType: AccountType) => {
    this.setState({ selectedAccount: accountType });
  };

  handleContinue = async () => {
    const { selectedAccount } = this.state;
    if (!selectedAccount) return;

    // Save selected account type to AsyncStorage
    await saveUserRole(selectedAccount);

    // Navigate to signup screen
    router.push({
      pathname: '/signup',
      params: { role: selectedAccount }
    });
  };

  render() {
    const { selectedAccount } = this.state;
    const isButtonEnabled = selectedAccount !== null;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={SelectAccountColors.white} />

        {/* Top Gradient */}
        <LinearGradient
          colors={SelectAccountColors.topGradient}
          locations={[0, 1]}
          style={styles.topGradient}
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, styles.scrollContentWithPadding]}
          showsVerticalScrollIndicator={false}>
          {/* Pregnant Woman Image - Bottom Layer (Behind Card) */}
          <View style={styles.imageContainerBottom}>
            <Image
              source={require('@/assets/images/select-account/pregnant-woman-2ff9e7.png')}
              style={styles.pregnantImageBottom}
              contentFit="contain"
            />
          </View>

          {/* Title Section */}
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.titleSection}>
            <Text style={styles.title}>
              <Text style={styles.titleGradient}>Bạn là ai trong hành trình này?</Text>
            </Text>
            <Text style={styles.subtitle}>Chọn 1 trong 2 để tiếp tục</Text>
          </Animated.View>

          {/* Account Options */}
          <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.cardsContainer}>
            {ACCOUNT_OPTIONS.map((option) => (
              <AccountCard
                key={option.id}
                option={option}
                isSelected={selectedAccount === option.id}
                onPress={() => this.handleSelectAccount(option.id)}
              />
            ))}
          </Animated.View>

          {/* Pregnant Woman Image - Top Layer (In Front of Card) */}
          <View style={styles.imageContainerTop}>
            <Image
              source={require('@/assets/images/select-account/pregnant-woman-2ff9e7.png')}
              style={styles.pregnantImageTop}
              contentFit="contain"
            />
          </View>
        </ScrollView>

        {/* Bottom Button */}
        <Animated.View entering={FadeInDown.delay(600).duration(600)} style={styles.bottomContainer}>
          <TouchableOpacity
            onPress={this.handleContinue}
            disabled={!isButtonEnabled}
            style={[styles.buttonContainer, !isButtonEnabled && styles.buttonDisabled]}
            activeOpacity={0.8}>
            <LinearGradient
              colors={isButtonEnabled ? SelectAccountColors.gradient : ['#CCCCCC', '#CCCCCC']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}>
              <Text style={styles.buttonText}>Chọn vai trò</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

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
    backgroundColor: SelectAccountColors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scaleSize(16),
  },
  scrollContentWithPadding: {
    paddingTop: scaleSize(59 + 16), // Status bar + padding
  },
  // Bottom Layer - Behind Card (40% dưới của hình ảnh)
  imageContainerBottom: {
    position: 'absolute',
    top: scaleSize(156) + scaleSize(200) * 0.6, // Bắt đầu từ 60% chiều cao
    right: scaleSize(20),
    width: scaleSize(150),
    height: scaleSize(200) * 0.4, // 40% chiều cao
    zIndex: 1, // Nằm dưới card
    overflow: 'hidden',
  },
  pregnantImageBottom: {
    width: '100%',
    height: scaleSize(200), // Full height của hình gốc
    marginTop: -scaleSize(200) * 0.6, // Dịch lên để hiển thị phần dưới
  },
  // Top Layer - In Front of Card (60% trên của hình ảnh)
  imageContainerTop: {
    position: 'absolute',
    top: scaleSize(156),
    right: scaleSize(20),
    width: scaleSize(150),
    height: scaleSize(200) * 0.6, // 60% chiều cao
    zIndex: 10, // Nằm trên card
    overflow: 'hidden',
  },
  pregnantImageTop: {
    width: '100%',
    height: scaleSize(200), // Full height của hình gốc
  },
  titleSection: {
    marginTop: scaleSize(24),
    marginBottom: scaleSize(32),
    gap: scaleSize(8),
  },
  title: {
    fontSize: scaleSize(20),
    fontWeight: '700',
    lineHeight: scaleSize(24),
    letterSpacing: 0.15,
  },
  titleGradient: {
    color: SelectAccountColors.primary,
  },
  subtitle: {
    fontSize: scaleSize(16),
    fontWeight: '400',
    lineHeight: scaleSize(24),
    color: SelectAccountColors.neutral,
  },
  cardsContainer: {
    marginBottom: scaleSize(48),
  },
  bottomContainer: {
    position: 'absolute',
    bottom: scaleSize(223),
    left: 0,
    right: 0,
    paddingHorizontal: scaleSize(16),
  },
  buttonContainer: {
    width: '100%',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  gradientButton: {
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: scaleSize(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: scaleSize(16),
    fontWeight: '600',
    color: SelectAccountColors.white,
    lineHeight: scaleSize(20),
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
    borderRadius: scaleSize(100),
    backgroundColor: SelectAccountColors.black,
  },
});

