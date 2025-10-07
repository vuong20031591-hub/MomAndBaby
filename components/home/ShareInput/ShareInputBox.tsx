/**
 * Share Input Box Component
 * Input box để chia sẻ hoặc đặt câu hỏi
 */

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { HomeColors, scaleSize, FontSizes, BorderRadius, Spacing } from '@/constants/home';

interface ShareInputBoxProps {
  avatarUrl?: string;
  onPress?: () => void;
}

export const ShareInputBox: React.FC<ShareInputBoxProps> = ({
  avatarUrl,
  onPress,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      {/* Avatar */}
      <Image
        source={
          avatarUrl
            ? { uri: avatarUrl }
            : require('@/assets/images/home/avatar-1.png')
        }
        style={styles.avatar}
        resizeMode="cover"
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
    borderRadius: BorderRadius.small,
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

