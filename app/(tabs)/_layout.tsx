/**
 * Bottom Tab Navigation Layout
 * Tab navigator với 5 tabs: Home, Book, Shop, Lovely, Profile
 */

import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, Text } from 'react-native';

import {
    AITabIcon,
    BookTabIcon,
    LovelyTabIcon,
    ProfileTabIcon,
    ShopTabIcon,
} from '@/components/tabs/TabIcons';
import { HomeColors, TabBar } from '@/constants/home';

// Gradient Label Component
const GradientLabel = ({ focused, children }: { focused: boolean; children: string }) => {
  if (!focused) {
    return (
      <Text
        numberOfLines={1}
        style={{
          fontSize: TabBar.labelFontSize,
          fontWeight: '600',
          color: HomeColors.neutralMain,
        }}
      >
        {children}
      </Text>
    );
  }

  return (
    <MaskedView
      maskElement={
        <Text
          numberOfLines={1}
          style={{
            fontSize: TabBar.labelFontSize,
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {children}
        </Text>
      }
    >
      <LinearGradient
        colors={['#FF9799', '#FF5256']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text
          numberOfLines={1}
          style={{
            fontSize: TabBar.labelFontSize,
            fontWeight: '600',
            opacity: 0,
          }}
        >
          {children}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: HomeColors.primary,
        tabBarInactiveTintColor: HomeColors.neutralMain,
        headerShown: false,
        tabBarStyle: {
          height: TabBar.height,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 10,
          backgroundColor: HomeColors.white,
          borderTopWidth: 1,
          borderTopColor: HomeColors.neutralN02,
        },
        tabBarLabelStyle: {
          fontSize: TabBar.labelFontSize,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mẹ bầu',
          tabBarIcon: ({ color, focused }) => (
            <LovelyTabIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <GradientLabel focused={focused}>Mẹ bầu</GradientLabel>
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Cẩm nang',
          tabBarIcon: ({ color, focused }) => (
            <BookTabIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <GradientLabel focused={focused}>Cẩm nang</GradientLabel>
          ),
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: 'Marketplace',
          tabBarIcon: ({ color, focused }) => (
            <ShopTabIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <GradientLabel focused={focused}>Marketplace</GradientLabel>
          ),
        }}
      />
      <Tabs.Screen
        name="lovely"
        options={{
          title: 'Trợ lý AI',
          tabBarIcon: ({ color, focused }) => (
            <AITabIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <GradientLabel focused={focused}>Trợ lý AI</GradientLabel>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Cá nhân',
          tabBarIcon: ({ color, focused }) => (
            <ProfileTabIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <GradientLabel focused={focused}>Cá nhân</GradientLabel>
          ),
        }}
      />
    </Tabs>
  );
}

