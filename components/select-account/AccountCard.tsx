/**
 * AccountCard Component
 * Card để chọn loại tài khoản
 */

import { scaleSize, SelectAccountColors } from '@/constants/select-account';
import type { AccountOption } from '@/types/select-account';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

interface AccountCardProps {
  option: AccountOption;
  isSelected: boolean;
  onPress: () => void;
}

export class AccountCard extends React.PureComponent<AccountCardProps> {
  renderCheckmark() {
    const { isSelected } = this.props;

    if (!isSelected) return null;

    // Checkmark icon tròn với gradient background và dấu tick trắng
    return (
      <Animated.View entering={ZoomIn.duration(200)} style={styles.checkmarkContainerBottom}>
        <LinearGradient
          colors={[SelectAccountColors.gradient[0], SelectAccountColors.gradient[1]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.checkmarkCircle}
        >
          <Ionicons name="checkmark" size={scaleSize(18)} color={SelectAccountColors.white} />
        </LinearGradient>
      </Animated.View>
    );
  }

  renderContent() {
    const { option, isSelected } = this.props;

    // Khi card được chọn, text color chuyển sang white để dễ đọc trên gradient
    const textColor = isSelected
      ? SelectAccountColors.white
      : option.textColor;

    return (
      <View style={styles.contentContainer}>
        <Text style={[styles.title, { color: textColor }]}>
          {option.title}
        </Text>
        <Text style={[styles.description, { color: textColor }]}>
          {option.description}
        </Text>
      </View>
    );
  }

  render() {
    const { option, isSelected, onPress } = this.props;

    if (option.hasBackgroundImage && option.backgroundImage) {
      // Card "Gia đình" với background image
      // Hiển thị gradient khi được chọn, background color khi chưa chọn
      if (isSelected) {
        return (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={styles.card}>
            <LinearGradient
              colors={[SelectAccountColors.yellowGradientStart, SelectAccountColors.yellowGradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientCard}>
              <Image
                source={option.backgroundImage}
                style={[styles.backgroundImage, { opacity: 0.08 }]}
                contentFit="cover"
              />
              {this.renderContent()}
              {this.renderCheckmark()}
            </LinearGradient>
          </TouchableOpacity>
        );
      } else {
        return (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={[styles.card, { backgroundColor: option.backgroundColor }]}>
            <Image
              source={option.backgroundImage}
              style={[styles.backgroundImage, { opacity: 0.08 }]}
              contentFit="cover"
            />
            {this.renderContent()}
          </TouchableOpacity>
        );
      }
    }

    // Card "Mẹ bầu" với background color
    // Hiển thị gradient khi được chọn, background color khi chưa chọn
    if (isSelected) {
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPress}
          style={styles.card}>
          <LinearGradient
            colors={[SelectAccountColors.gradient[0], SelectAccountColors.gradient[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientCard}>
            {this.renderContent()}
            {this.renderCheckmark()}
          </LinearGradient>
        </TouchableOpacity>
      );
    } else {
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPress}
          style={[styles.card, { backgroundColor: option.backgroundColor }]}>
          {this.renderContent()}
          <LinearGradient
            colors={['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 1)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            locations={[0, 1]}
            style={styles.cardGradientBottom}
          />
        </TouchableOpacity>
      );
    }
  }
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: scaleSize(160),
    borderRadius: scaleSize(8),
    overflow: 'hidden',
    marginBottom: scaleSize(24),
    zIndex: 5, // Nằm giữa bottom layer (1) và top layer (10)
  },
  gradientCard: {
    width: '100%',
    height: '100%',
    borderRadius: scaleSize(8),
  },
  backgroundImage: {
    width: scaleSize(394),
    height: scaleSize(231),
    position: 'absolute',
    left: scaleSize(-17),
    top: scaleSize(-29),
  },
  backgroundImageInner: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFA01A',
  },
  contentContainer: {
    padding: scaleSize(24),
    paddingTop: scaleSize(24),
    paddingBottom: scaleSize(16),
    maxWidth: scaleSize(226),
    gap: scaleSize(8),
  },
  title: {
    fontSize: scaleSize(24),
    fontWeight: '700',
    lineHeight: scaleSize(32),
    letterSpacing: 0.5,
  },
  description: {
    fontSize: scaleSize(14),
    fontWeight: '400',
    lineHeight: scaleSize(20),
  },
  checkmarkContainer: {
    position: 'absolute',
    bottom: scaleSize(16),
    right: scaleSize(16),
    width: scaleSize(40),
    height: scaleSize(6),
    backgroundColor: SelectAccountColors.white,
    borderRadius: scaleSize(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    width: '100%',
    height: '100%',
  },
  cardGradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
  },
  checkmarkContainerBottom: {
    position: 'absolute',
    bottom: scaleSize(16),
    right: scaleSize(16),
  },
  checkmarkCircle: {
    width: scaleSize(32),
    height: scaleSize(32),
    borderRadius: scaleSize(16),
    alignItems: 'center',
    justifyContent: 'center',
    // Shadow cho depth
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

