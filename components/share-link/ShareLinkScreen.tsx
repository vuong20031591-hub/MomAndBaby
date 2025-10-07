import {
  BorderRadius,
  FontSizes,
  scaleSize,
  ShareLinkColors,
  ShareLinkText,
  Spacing,
} from '@/constants/share-link';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
  Clipboard,
  Image,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Share Icon Component
const ShareIcon = () => (
  <Svg width={scaleSize(20)} height={scaleSize(20)} viewBox="0 0 20 20" fill="none">
    <Path
      d="M10.8333 4.16667V12.5M10.8333 4.16667L13.3333 6.66667M10.8333 4.16667L8.33333 6.66667"
      stroke="#FFFFFF"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M5.83333 9.16667V14.1667C5.83333 14.6087 6.00893 15.0326 6.32149 15.3452C6.63405 15.6577 7.05797 15.8333 7.5 15.8333H14.1667C14.6087 15.8333 15.0326 15.6577 15.3452 15.3452C15.6577 15.0326 15.8333 14.6087 15.8333 14.1667V9.16667"
      stroke="#FFFFFF"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

interface ShareLinkScreenProps {}

interface ShareLinkScreenState {
  shareLink: string;
  copied: boolean;
}

// Gradient Text Component
const GradientText: React.FC<{ text: string; style: any }> = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>
        {text}
      </Text>
    }>
    <LinearGradient
      colors={ShareLinkColors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

export class ShareLinkScreen extends Component<ShareLinkScreenProps, ShareLinkScreenState> {
  constructor(props: ShareLinkScreenProps) {
    super(props);
    this.state = {
      shareLink: ShareLinkText.linkPlaceholder,
      copied: false,
    };
  }

  handleCopy = () => {
    Clipboard.setString(this.state.shareLink);
    this.setState({ copied: true });
    setTimeout(() => {
      this.setState({ copied: false });
    }, 2000);
  };

  handleShare = async () => {
    try {
      await Share.share({
        message: `Hãy cùng tôi chăm sóc bé yêu! ${this.state.shareLink}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  handleLater = () => {
    // Navigate to home screen (tabs)
    router.replace('/(tabs)' as any);
  };

  render() {
    const { shareLink, copied } = this.state;

    return (
      <View style={styles.container}>
        {/* Status Bar Spacer */}
        <View style={styles.statusBar} />

        {/* Top Gradient Background */}
        <LinearGradient
          colors={ShareLinkColors.topGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
        />

        {/* Decorative Circles */}
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />

        {/* Heart Icon */}
        <View style={styles.heartContainer}>
          <Image
            source={require('@/assets/images/share-link/lovely.png')}
            style={styles.heartImage}
            resizeMode="contain"
          />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <GradientText text={ShareLinkText.title} style={styles.title} />
          <Text style={styles.description}>{ShareLinkText.description}</Text>
        </View>

        {/* Link Section */}
        <Text style={styles.linkLabel}>{ShareLinkText.linkLabel}</Text>
        <View style={styles.linkContainer}>
          <Text style={styles.linkText}>{shareLink}</Text>
          <TouchableOpacity onPress={this.handleCopy}>
            <Text style={styles.copyButton}>
              {copied ? 'Đã sao chép!' : ShareLinkText.copyButton}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Share Button */}
        <TouchableOpacity onPress={this.handleShare} activeOpacity={0.8}>
          <LinearGradient
            colors={ShareLinkColors.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.shareButton}>
            <Text style={styles.shareButtonText}>{ShareLinkText.shareButton}</Text>
            <ShareIcon />
          </LinearGradient>
        </TouchableOpacity>

        {/* Later Button */}
        <TouchableOpacity
          style={styles.laterButton}
          onPress={this.handleLater}
          activeOpacity={0.8}>
          <Text style={styles.laterButtonText}>{ShareLinkText.laterButton}</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ShareLinkColors.white,
    position: 'relative',
  },
  statusBar: {
    height: scaleSize(54),
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  circle: {
    position: 'absolute',
    borderRadius: scaleSize(100),
    backgroundColor: ShareLinkColors.primaryMain,
    opacity: 0.2,
  },
  circle1: {
    width: scaleSize(8),
    height: scaleSize(8),
    top: scaleSize(178),
    left: scaleSize(232),
  },
  circle2: {
    width: scaleSize(20),
    height: scaleSize(20),
    top: scaleSize(200),
    left: scaleSize(127),
  },
  circle3: {
    width: scaleSize(10),
    height: scaleSize(10),
    top: scaleSize(248),
    left: scaleSize(240),
  },
  heartContainer: {
    position: 'absolute',
    top: scaleSize(186),
    left: scaleSize(156.5),
    width: scaleSize(80),
    height: scaleSize(80),
  },
  heartImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    position: 'absolute',
    top: scaleSize(282),
    left: scaleSize(16),
    width: scaleSize(361),
    alignItems: 'center',
    gap: Spacing.xs,
  },
  title: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: FontSizes.title * 1.2,
  },
  description: {
    fontSize: FontSizes.body,
    fontWeight: '400',
    color: ShareLinkColors.neutralMain,
    textAlign: 'center',
    lineHeight: FontSizes.body * 1.5,
    width: '100%',
  },
  linkLabel: {
    position: 'absolute',
    top: scaleSize(450),
    left: scaleSize(16),
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: ShareLinkColors.black,
  },
  linkContainer: {
    position: 'absolute',
    top: scaleSize(490),
    left: scaleSize(16),
    width: scaleSize(361),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ShareLinkColors.neutralLight,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  linkText: {
    fontSize: FontSizes.body,
    color: ShareLinkColors.neutralMain,
    flex: 1,
  },
  copyButton: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: ShareLinkColors.linkBlue,
  },
  shareButton: {
    position: 'absolute',
    top: scaleSize(533),
    left: scaleSize(16),
    width: scaleSize(361),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.md,
  },
  shareButtonText: {
    fontSize: FontSizes.subtitle,
    fontWeight: '600',
    color: ShareLinkColors.white,
    lineHeight: FontSizes.subtitle * 1.25,
  },
  laterButton: {
    position: 'absolute',
    top: scaleSize(646),
    left: scaleSize(16),
    width: scaleSize(360),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.md,
    backgroundColor: ShareLinkColors.neutralLight,
  },
  laterButtonText: {
    fontSize: FontSizes.subtitle,
    fontWeight: '600',
    color: ShareLinkColors.neutralMain,
    lineHeight: FontSizes.subtitle * 1.25,
  },
});

