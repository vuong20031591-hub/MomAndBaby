import { BackButton } from '@/components/common';
import {
    BorderRadius,
    FindMotherAccountColors,
    FindMotherAccountText,
    FontSizes,
    scaleSize,
    Spacing,
} from '@/constants/find-mother-account';
import { familyService } from '@/services';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface FindMotherAccountScreenProps {
  phoneNumber: string;
  motherId: string;
  motherName: string;
  motherAvatar?: string;
}

interface FindMotherAccountScreenState {
  isSending: boolean;
}

// Gradient Text Component
const GradientText: React.FC<{ text: string; style: any }> = ({ text, style }) => (
  <MaskedView
    maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>{text}</Text>
    }>
    <LinearGradient
      colors={FindMotherAccountColors.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      <Text style={[style, { opacity: 0 }]}>{text}</Text>
    </LinearGradient>
  </MaskedView>
);

export class FindMotherAccountScreen extends Component<
  FindMotherAccountScreenProps,
  FindMotherAccountScreenState
> {
  constructor(props: FindMotherAccountScreenProps) {
    super(props);
    this.state = {
      isSending: false,
    };
  }

  handleBack = () => {
    router.back();
  };

  handleSendRequest = async () => {
    const { motherId, isSending } = this.state;

    if (isSending) return;

    this.setState({ isSending: true });

    try {
      await familyService.sendRequest(this.props.motherId);
      
      this.setState({ isSending: false });

      // Navigate to confirmation screen
      router.push('/family-confirmation');
    } catch (error: any) {
      console.error('[FindMotherAccount] Send request error:', error);
      this.setState({ isSending: false });
      
      Alert.alert(
        'Lỗi',
        error.message || 'Không thể gửi yêu cầu. Vui lòng thử lại.',
        [{ text: 'OK' }]
      );
    }
  };

  render() {
    const { phoneNumber, motherName, motherAvatar } = this.props;
    const { isSending } = this.state;

    return (
      <View style={styles.container}>
        {/* Top Gradient Background */}
        <LinearGradient
          colors={FindMotherAccountColors.topGradient}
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
          <GradientText text={FindMotherAccountText.title} style={styles.title} />
          <Text style={styles.description}>{FindMotherAccountText.description}</Text>
        </View>

        {/* Account Card */}
        <View style={styles.accountCard}>
          {motherAvatar ? (
            <Image
              source={{ uri: motherAvatar }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarText}>{motherName.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.accountInfo}>
            <Text style={styles.motherName}>{motherName}</Text>
            <Text style={styles.phoneNumber}>{phoneNumber}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Mẹ bầu</Text>
            </View>
          </View>
        </View>

        {/* Send Button */}
        <TouchableOpacity
          onPress={this.handleSendRequest}
          activeOpacity={0.8}
          disabled={isSending}
          style={styles.sendButtonContainer}>
          <LinearGradient
            colors={FindMotherAccountColors.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.sendButton}>
            {isSending ? (
              <ActivityIndicator color={FindMotherAccountColors.white} />
            ) : (
              <Text style={styles.sendButtonText}>{FindMotherAccountText.sendButton}</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Note */}
        <Text style={styles.note}>{FindMotherAccountText.note}</Text>
      </View>
    );
  }
}

// Wrapper component to get route params
export default function FindMotherAccountWrapper() {
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const motherId = (params.motherId as string) || '';
  const motherName = (params.motherName as string) || '';
  const motherAvatar = (params.motherAvatar as string) || '';
  
  return (
    <FindMotherAccountScreen 
      phoneNumber={phoneNumber}
      motherId={motherId}
      motherName={motherName}
      motherAvatar={motherAvatar}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FindMotherAccountColors.white,
    position: 'relative',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  content: {
    position: 'absolute',
    top: scaleSize(123),
    left: scaleSize(16),
    width: scaleSize(361),
    gap: Spacing.sm,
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
    color: FindMotherAccountColors.neutralMain,
    textAlign: 'left',
    lineHeight: FontSizes.body * 1.5,
    width: '100%',
  },
  accountCard: {
    position: 'absolute',
    top: scaleSize(239),
    left: scaleSize(16),
    width: scaleSize(361),
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: scaleSize(64),
    height: scaleSize(64),
    borderRadius: BorderRadius.avatar,
  },
  accountInfo: {
    flex: 1,
    flexDirection: 'column',
    gap: Spacing.xs,
  },
  avatarPlaceholder: {
    backgroundColor: FindMotherAccountColors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: scaleSize(24),
    fontWeight: '700',
    color: FindMotherAccountColors.primary,
  },
  motherName: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: FindMotherAccountColors.neutralDark,
    lineHeight: FontSizes.subtitle * 1.25,
  },
  phoneNumber: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '400',
    color: FindMotherAccountColors.neutralMain,
    lineHeight: FontSizes.bodySmall * 1.43,
  },
  badge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    backgroundColor: FindMotherAccountColors.primaryLight,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    color: FindMotherAccountColors.primary,
  },
  sendButtonContainer: {
    position: 'absolute',
    top: scaleSize(355),
    left: scaleSize(16),
    width: scaleSize(361),
  },
  sendButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(10),
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: BorderRadius.md,
  },
  sendButtonText: {
    fontSize: FontSizes.subtitle,
    fontWeight: '600',
    color: FindMotherAccountColors.white,
    lineHeight: FontSizes.subtitle * 1.25,
  },
  note: {
    position: 'absolute',
    top: scaleSize(423),
    left: scaleSize(16),
    width: scaleSize(361),
    fontSize: FontSizes.bodySmall,
    fontWeight: '400',
    color: FindMotherAccountColors.neutralMain,
    textAlign: 'left',
    lineHeight: FontSizes.bodySmall * 1.43,
  },
});

