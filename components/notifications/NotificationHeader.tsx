/**
 * NotificationHeader Component
 * Header cho màn hình thông báo
 */

import { NotificationColors } from '@/constants/notifications';
import { scaleSize } from '@/constants/signup';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { Component } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface NotificationHeaderProps {
  onMarkAllRead: () => void;
}

export class NotificationHeader extends Component<NotificationHeaderProps> {
  handleBack = () => {
    router.back();
  };

  render() {
    const { onMarkAllRead } = this.props;

    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={this.handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={scaleSize(24)} color={NotificationColors.black} />
        </TouchableOpacity>

        <Text style={styles.title}>Thông báo</Text>

        <TouchableOpacity onPress={onMarkAllRead} style={styles.markReadButton}>
          <Ionicons name="checkmark-done" size={scaleSize(24)} color={NotificationColors.primary} />
        </TouchableOpacity>
      </View>
    );
  }
}

const STATUSBAR_HEIGHT = Platform.OS === 'android' ? 0 : 0;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(59) + STATUSBAR_HEIGHT,
    paddingBottom: scaleSize(16),
    backgroundColor: 'transparent',
  },
  backButton: {
    padding: scaleSize(8),
    borderRadius: scaleSize(100),
  },
  title: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(20),
    lineHeight: scaleSize(24),
    color: NotificationColors.black,
  },
  markReadButton: {
    padding: scaleSize(8),
    borderRadius: scaleSize(100),
    backgroundColor: NotificationColors.neutralLight,
  },
});

