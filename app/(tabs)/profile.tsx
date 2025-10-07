/**
 * Profile Tab Screen
 * Màn hình Profile với chức năng Reset App
 */

import { HomeColors } from '@/constants/home';
import { resetApp } from '@/utils/reset-app';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileTab() {
  const handleResetApp = () => {
    Alert.alert(
      '⚠️ Reset App',
      'Bạn có chắc chắn muốn reset app về trạng thái ban đầu?\n\n' +
      'Tất cả dữ liệu sẽ bị xóa:\n' +
      '• Thông tin đăng nhập\n' +
      '• Tokens\n' +
      '• User role\n' +
      '• Onboarding status\n\n' +
      'App sẽ quay về màn hình Onboarding.',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetApp();
              Alert.alert('✅ Thành công', 'App đã được reset về trạng thái ban đầu');
            } catch (error: any) {
              Alert.alert('❌ Lỗi', error.message || 'Không thể reset app');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Profile</Text>
      <Text style={styles.subtitle}>Màn hình này sẽ được thiết kế sau</Text>

      {/* Reset App Button */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔧 Developer Tools</Text>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleResetApp}
          activeOpacity={0.7}
        >
          <Text style={styles.resetButtonText}>🔄 Reset App</Text>
          <Text style={styles.resetButtonSubtext}>
            Xóa tất cả dữ liệu và quay về Onboarding
          </Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          💡 Tip: Sử dụng chức năng này để test lại flow đăng nhập từ đầu
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HomeColors.white,
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: HomeColors.primary,
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 60,
  },
  subtitle: {
    fontSize: 16,
    color: HomeColors.neutralMain,
    textAlign: 'center',
    marginBottom: 40,
  },
  section: {
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: HomeColors.neutralMain,
    marginBottom: 16,
  },
  resetButton: {
    backgroundColor: '#FF5256',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  resetButtonSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    color: HomeColors.neutralMain,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

