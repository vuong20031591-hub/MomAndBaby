/**
 * Bottom Tab Navigation Layout
 * Tab navigator với 5 tabs: Home, Book, Shop, Lovely, Profile
 */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { AIIcon, BookIcon, ProfileIcon, ShopIcon } from '@/components/icons';
import { HomeColors, TabBar } from '@/constants/home';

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
            <MaterialCommunityIcons
              name="heart"
              size={TabBar.iconSize}
              color={focused ? HomeColors.primary : color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Cẩm nang',
          tabBarIcon: ({ color, focused }) => (
            <BookIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: 'Marketplace',
          tabBarIcon: ({ color, focused }) => (
            <ShopIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="lovely"
        options={{
          title: 'Trợ lý AI',
          tabBarIcon: ({ color, focused }) => (
            <AIIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Cá nhân',
          tabBarIcon: ({ color, focused }) => (
            <ProfileIcon
              size={TabBar.iconSize}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

