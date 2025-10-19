/**
 * Quick Action Icons
 * Custom PNG icons cho các quick actions từ Figma (3x scale)
 */

import { scaleSize } from '@/constants/home';
import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet } from 'react-native';

interface IconProps {
  size?: number;
}

/**
 * SOS Icon
 * Background: #FFE1D6
 * Border: #FF5256 (Primary/Main)
 */
export const SOSIcon: React.FC<IconProps> = ({ size = 44 }) => {
  return (
    <Image
      source={require('@/assets/images/home/icons/icon-sos.png')}
      style={[styles.icon, {
        width: scaleSize(size),
        height: scaleSize(size),
      }]}
      contentFit="contain"
    />
  );
};

/**
 * Video 3D Icon
 * Background: #D6F0FF
 */
export const Video3DIcon: React.FC<IconProps> = ({ size = 44 }) => {
  return (
    <Image
      source={require('@/assets/images/home/icons/icon-video-3d.png')}
      style={[styles.icon, {
        width: scaleSize(size),
        height: scaleSize(size),
      }]}
      contentFit="contain"
    />
  );
};

/**
 * Diary Icon (Nhật ký)
 * Background: #FFE9E0
 */
export const DiaryIcon: React.FC<IconProps> = ({ size = 44 }) => {
  return (
    <Image
      source={require('@/assets/images/home/icons/icon-diary.png')}
      style={[styles.icon, {
        width: scaleSize(size),
        height: scaleSize(size),
      }]}
      contentFit="contain"
    />
  );
};

/**
 * Pregnancy Book Icon (Sổ thai kỳ)
 * Background: #D6FAF3
 */
export const PregnancyBookIcon: React.FC<IconProps> = ({ size = 44 }) => {
  return (
    <Image
      source={require('@/assets/images/home/icons/icon-pregnancy-book.png')}
      style={[styles.icon, {
        width: scaleSize(size),
        height: scaleSize(size),
      }]}
      contentFit="contain"
    />
  );
};

/**
 * Family Icon (Gia đình)
 * Background: #FEF4D7
 */
export const FamilyIcon: React.FC<IconProps> = ({ size = 44 }) => {
  return (
    <Image
      source={require('@/assets/images/home/icons/icon-family.png')}
      style={[styles.icon, {
        width: scaleSize(size),
        height: scaleSize(size),
      }]}
      contentFit="contain"
    />
  );
};

const styles = StyleSheet.create({
  icon: {
    // PNG icons đã bao gồm background và border từ Figma
  },
});

