/**
 * NotFoundAccountScreen Component
 * Màn hình không tìm thấy tài khoản mẹ bầu
 */

import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FontSizes,
    NotFoundAccountColors,
    NotFoundAccountText,
    scaleSize
} from '@/constants/not-found-account';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

// Gradient Text Component
const GradientText: React.FC<{ text: string; style: any }> = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>{text}</Text>
    }>
    <LinearGradient
      colors={NotFoundAccountColors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

// Close Circle Icon Component (from SVG file)
const CloseCircleIcon = () => (
  <Svg width={scaleSize(80)} height={scaleSize(80)} viewBox="0 0 80 80" fill="none">
    <Rect width={80} height={80} rx={40} fill={NotFoundAccountColors.primaryMain} fillOpacity={0.2} />
    <Path
      d="M39.9998 6.66663C21.6332 6.66663 6.6665 21.6333 6.6665 40C6.6665 58.3666 21.6332 73.3333 39.9998 73.3333C58.3665 73.3333 73.3332 58.3666 73.3332 40C73.3332 21.6333 58.3665 6.66663 39.9998 6.66663ZM51.1998 47.6666C52.1665 48.6333 52.1665 50.2333 51.1998 51.2C50.6998 51.7 50.0665 51.9333 49.4332 51.9333C48.7998 51.9333 48.1665 51.7 47.6665 51.2L39.9998 43.5333L32.3332 51.2C31.8332 51.7 31.1998 51.9333 30.5665 51.9333C29.9332 51.9333 29.2998 51.7 28.7998 51.2C27.8332 50.2333 27.8332 48.6333 28.7998 47.6666L36.4665 40L28.7998 32.3333C27.8332 31.3666 27.8332 29.7666 28.7998 28.8C29.7665 27.8333 31.3665 27.8333 32.3332 28.8L39.9998 36.4666L47.6665 28.8C48.6332 27.8333 50.2332 27.8333 51.1998 28.8C52.1665 29.7666 52.1665 31.3666 51.1998 32.3333L43.5332 40L51.1998 47.6666Z"
      fill={NotFoundAccountColors.primaryMain}
    />
  </Svg>
);

export class NotFoundAccountScreen extends Component {
  handleBack = () => {
    router.back();
  };

  handleRetry = () => {
    // Navigate back to family phone screen to retry
    router.back();
  };

  handleLater = () => {
    // Skip and go to home screen
    router.replace('/(tabs)' as any);
  };

  render() {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={NotFoundAccountColors.white} />

        {/* Top Gradient Background */}
        <LinearGradient
          colors={NotFoundAccountColors.topGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Close Circle Icon */}
          <CloseCircleIcon />

          {/* Text Content */}
          <View style={styles.textContainer}>
            <GradientText text={NotFoundAccountText.title} style={styles.title} />
            <Text style={styles.description}>{NotFoundAccountText.description}</Text>
          </View>
        </View>

        {/* Retry Button */}
        <TouchableOpacity
          style={styles.retryButton}
          onPress={this.handleRetry}
          activeOpacity={0.8}>
          <LinearGradient
            colors={NotFoundAccountColors.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientButton}>
            <Text style={styles.retryButtonText}>{NotFoundAccountText.retryButton}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Later Button */}
        <TouchableOpacity
          style={styles.laterButton}
          onPress={this.handleLater}
          activeOpacity={0.8}>
          <Text style={styles.laterButtonText}>{NotFoundAccountText.laterButton}</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: NotFoundAccountColors.white,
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
  content: {
    position: 'absolute',
    top: scaleSize(250),
    left: scaleSize(16),
    width: scaleSize(360),
    alignItems: 'center',
    gap: scaleSize(16),
  },

  textContainer: {
    width: '100%',
    alignItems: 'center',
    gap: scaleSize(8),
  },
  title: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    lineHeight: FontSizes.title * 1.2,
    textAlign: 'center',
  },
  description: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    lineHeight: FontSizes.body * 1.5,
    color: NotFoundAccountColors.neutralMain,
    textAlign: 'center',
  },
  retryButton: {
    position: 'absolute',
    top: scaleSize(490),
    left: scaleSize(16),
    width: scaleSize(361),
    height: scaleSize(44),
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  gradientButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scaleSize(32),
    paddingVertical: scaleSize(12),
  },
  retryButtonText: {
    fontSize: FontSizes.body,
    fontWeight: '600',
    lineHeight: FontSizes.body * 1.25,
    color: NotFoundAccountColors.white,
  },
  laterButton: {
    position: 'absolute',
    top: scaleSize(550),
    left: scaleSize(16),
    width: scaleSize(361),
    height: scaleSize(44),
    borderRadius: BorderRadius.sm,
    backgroundColor: NotFoundAccountColors.neutralLight,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scaleSize(32),
    paddingVertical: scaleSize(12),
  },
  laterButtonText: {
    fontSize: FontSizes.body,
    fontWeight: '600',
    lineHeight: FontSizes.body * 1.25,
    color: NotFoundAccountColors.neutralMain,
  },
});

export default NotFoundAccountScreen;

