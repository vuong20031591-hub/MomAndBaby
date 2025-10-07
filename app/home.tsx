/**
 * Home Screen (Placeholder)
 * Màn hình Home tạm thời - sẽ được thay thế sau
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏠 Home Screen</Text>
      <Text style={styles.subtitle}>Màn hình này sẽ được thiết kế sau</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FF5256',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#576375',
    textAlign: 'center',
  },
});

