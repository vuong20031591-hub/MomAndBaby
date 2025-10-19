/**
 * Post Header Component
 * Header của bài viết với avatar, tên, thời gian
 */

import { CommunityFeed, FontSizes, HomeColors, Spacing } from '@/constants/home';
import type { PostAuthor } from '@/types/home';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PostHeaderProps {
  author: PostAuthor;
  timestamp: string;
  onMorePress: () => void;
}

export const PostHeader: React.FC<PostHeaderProps> = ({
  author,
  timestamp,
  onMorePress,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <View style={styles.avatarContainer}>
          <Image
            source={author.avatar}
            style={styles.avatar}
            contentFit="cover"
          />
          {/* Green status indicator */}
          <View style={styles.statusIndicator} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.authorName}>{author.name}</Text>
          <Text style={styles.timestamp}>{timestamp}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.moreButton}
        onPress={onMorePress}
        activeOpacity={0.7}
      >
        <Ionicons
          name="ellipsis-vertical"
          size={20}
          color={HomeColors.neutralMain}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    width: CommunityFeed.avatarSize,
    height: CommunityFeed.avatarSize,
  },
  avatar: {
    width: CommunityFeed.avatarSize,
    height: CommunityFeed.avatarSize,
    borderRadius: CommunityFeed.avatarSize / 2,
    backgroundColor: HomeColors.neutralN01,
  },
  statusIndicator: {
    position: 'absolute',
    left: 34, // x: 34 from Figma (Ellipse 34)
    top: 36, // y: 36 from Figma
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00C48C', // Semantic/Green/Main
    borderWidth: 2,
    borderColor: HomeColors.white,
  },
  textContainer: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  authorName: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: HomeColors.black,
    marginBottom: 4,
    lineHeight: FontSizes.subtitle * 1.3,
  },
  timestamp: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
    lineHeight: FontSizes.body * 1.4,
  },
  moreButton: {
    padding: Spacing.sm,
  },
});

