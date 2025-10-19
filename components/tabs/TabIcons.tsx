/**
 * Tab Bar Icons
 * Custom PNG icons cho bottom tab navigation từ Figma (3x scale)
 */

import MaskedView from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface TabIconProps {
  size?: number;
  focused?: boolean;
  color?: string;
}

/**
 * Lovely Icon (Mẹ bầu)
 * Heart icon with gradient when focused
 */
export const LovelyTabIcon: React.FC<TabIconProps> = ({
  size = 24,
  focused = false,
  color = '#576375'
}) => {
  return (
    <Image
      source={require('@/assets/images/tabs/tab-lovely.png')}
      style={[styles.icon, {
        width: size,
        height: size,
      }]}
      contentFit="contain"
      tintColor={focused ? undefined : color}
    />
  );
};

/**
 * Book Icon (Cẩm nang)
 */
export const BookTabIcon: React.FC<TabIconProps> = ({
  size = 24,
  focused = false,
  color = '#576375'
}) => {
  return (
    <Image
      source={focused
        ? require('@/assets/images/tabs/tab-book-focused.png')
        : require('@/assets/images/tabs/tab-book.png')
      }
      style={[styles.icon, {
        width: size,
        height: size,
      }]}
      contentFit="contain"
      tintColor={focused ? undefined : color}
    />
  );
};

/**
 * Shop Icon (Marketplace)
 * Note: Khi focused, icon có gradient giống các icon khác
 */
export const ShopTabIcon: React.FC<TabIconProps> = ({
  size = 24,
  focused = false,
  color = '#576375'
}) => {
  if (!focused) {
    return (
      <Image
        source={require('@/assets/images/tabs/tab-shop.png')}
        style={[styles.icon, {
          width: size,
          height: size,
        }]}
        contentFit="contain"
        tintColor={color}
      />
    );
  }

  // Khi focused: Sử dụng gradient
  return (
    <MaskedView
      maskElement={
        <Image
          source={require('@/assets/images/tabs/tab-shop.png')}
          style={{
            width: size,
            height: size,
          }}
          contentFit="contain"
        />
      }
    >
      <LinearGradient
        colors={['#FF9799', '#FF5256']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          width: size,
          height: size,
        }}
      />
    </MaskedView>
  );
};

/**
 * AI Icon (Trợ lý AI)
 */
export const AITabIcon: React.FC<TabIconProps> = ({
  size = 24,
  focused = false,
  color = '#576375'
}) => {
  const iconSize = size * 0.9; // 90% của size để tạo padding

  return (
    <View style={{
      width: size,
      height: size,
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <Image
        source={focused
          ? require('@/assets/images/tabs/tab-ai-focused.png')
          : require('@/assets/images/tabs/tab-ai.png')
        }
        style={{
          width: iconSize,
          height: iconSize,
        }}
        contentFit="contain"
        tintColor={focused ? undefined : color}
      />
    </View>
  );
};

/**
 * Profile Icon (Cá nhân)
 */
export const ProfileTabIcon: React.FC<TabIconProps> = ({
  size = 24,
  focused = false,
  color = '#576375'
}) => {
  return (
    <Image
      source={focused
        ? require('@/assets/images/tabs/tab-profile-focused.png')
        : require('@/assets/images/tabs/tab-profile.png')
      }
      style={[styles.icon, {
        width: size,
        height: size,
      }]}
      contentFit="contain"
      tintColor={focused ? undefined : color}
    />
  );
};

const styles = StyleSheet.create({
  icon: {
    // PNG icons từ Figma
  },
});

