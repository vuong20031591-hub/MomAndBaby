/**
 * Profile Tab Screen (Placeholder)
 * Màn hình Profile - sẽ được implement sau
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { HomeColors } from '@/constants/home';

export default function ProfileTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Profile</Text>
      <Text style={styles.subtitle}>Màn hình này sẽ được thiết kế sau</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: HomeColors.white,
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: HomeColors.primary,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: HomeColors.neutralMain,
    textAlign: 'center',
  },
});

