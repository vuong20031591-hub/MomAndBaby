/**
 * Post Content Component
 * Nội dung bài viết với text và hình ảnh
 */

import { CommunityFeed, FontSizes, HomeColors, Spacing } from '@/constants/home';
import { getImageUrl } from '@/utils/image-url';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

interface PostContentProps {
  content: string;
  image?: any; // Legacy single image
  images?: string[]; // Multiple images from API
}

export const PostContent: React.FC<PostContentProps> = ({ content, image, images }) => {
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  // Determine which images to display
  const imagesToDisplay = images || (image ? [image] : []);
  const hasImages = imagesToDisplay.length > 0;

  const handleImageError = (imageUri: string) => {
    console.warn('[PostContent] Failed to load image:', imageUri);
    setFailedImages(prev => new Set([...prev, imageUri]));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.content} numberOfLines={4}>
        {content}
      </Text>
      
      {hasImages && (
        <View style={styles.imagesContainer}>
          {imagesToDisplay.length === 1 ? (
            // Single image - full width
            failedImages.has(imagesToDisplay[0]) ? (
              <View style={[styles.singleImage, styles.imagePlaceholder]}>
                <Ionicons name="image-outline" size={40} color={HomeColors.neutralMain} />
                <Text style={styles.placeholderText}>Không thể tải ảnh</Text>
              </View>
            ) : (
              <Image
                source={typeof imagesToDisplay[0] === 'string' ? { uri: getImageUrl(imagesToDisplay[0]) || imagesToDisplay[0] } : imagesToDisplay[0]}
                style={styles.singleImage}
                contentFit="cover"
                onError={() => handleImageError(imagesToDisplay[0])}
              />
            )
          ) : (
            // Multiple images - grid layout
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
              {imagesToDisplay.map((img, index) => (
                failedImages.has(img) ? (
                  <View key={index} style={[styles.gridImage, index < imagesToDisplay.length - 1 && styles.gridImageMargin, styles.imagePlaceholder]}>
                    <Ionicons name="image-outline" size={30} color={HomeColors.neutralMain} />
                  </View>
                ) : (
                  <Image
                    key={index}
                    source={typeof img === 'string' ? { uri: getImageUrl(img) || img } : img}
                    style={[styles.gridImage, index < imagesToDisplay.length - 1 && styles.gridImageMargin]}
                    contentFit="cover"
                    onError={() => handleImageError(img)}
                  />
                )
              ))}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },
  content: {
    fontSize: FontSizes.bodyMedium,
    color: HomeColors.black,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  imagesContainer: {
    marginTop: Spacing.sm,
  },
  singleImage: {
    width: '100%',
    height: CommunityFeed.postImageHeight,
    borderRadius: 8,
    backgroundColor: HomeColors.neutralN01,
  },
  imagesScroll: {
    flexDirection: 'row',
  },
  gridImage: {
    width: 200,
    height: CommunityFeed.postImageHeight,
    borderRadius: 8,
    backgroundColor: HomeColors.neutralN01,
  },
  gridImageMargin: {
    marginRight: Spacing.sm,
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
    marginTop: Spacing.sm,
  },
});

