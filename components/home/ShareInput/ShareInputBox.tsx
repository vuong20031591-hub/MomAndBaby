/**
 * Share Input Box Component
 * Input box để chia sẻ hoặc đặt câu hỏi
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { HomeColors, scaleSize, FontSizes, BorderRadius, Spacing } from '@/constants/home';
import { getImageUrl } from '@/utils/image-url';

interface ShareInputBoxProps {
  avatarUrl?: string;
  onPress?: () => void;
}

export const ShareInputBox: React.FC<ShareInputBoxProps> = ({
  avatarUrl,
  onPress,
}) => {
  // Determine avatar source - convert localhost to network URL
  const processedAvatarUrl = getImageUrl(avatarUrl);
  const avatarSource = processedAvatarUrl
    ? { uri: processedAvatarUrl }
    : require('@/assets/images/avatar-default/avatar-default.png');

  console.log('[ShareInputBox] Avatar:', { avatarUrl, processedUrl: processedAvatarUrl, hasUrl: !!processedAvatarUrl });

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      {/* Avatar */}
      <Image
        source={avatarSource}
        style={styles.avatar}
        contentFit="cover"
      />

      {/* Input Box */}
      <View style={styles.inputBox}>
        <Text style={styles.placeholder}>Chia sẻ hoặc đặt câu hỏi...</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(16),
    width: scaleSize(361),
  },
  avatar: {
    width: scaleSize(48),
    height: scaleSize(48),
    borderRadius: scaleSize(24),
    borderWidth: 2,
    borderColor: HomeColors.primary,
  },
  inputBox: {
    flex: 1,
    backgroundColor: HomeColors.neutralN01,
    borderRadius: BorderRadius.sm,
    padding: scaleSize(10),
    paddingHorizontal: scaleSize(16),
  },
  placeholder: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: FontSizes.body03,
    lineHeight: FontSizes.body03 * 1.5,
    color: HomeColors.neutralMain,
  },
});

