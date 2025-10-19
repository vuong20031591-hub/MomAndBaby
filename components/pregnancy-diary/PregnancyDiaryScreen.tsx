/**
 * Pregnancy Diary Screen
 * Màn hình Sổ thai kỳ
 */

import { BackButton } from '@/components/common';
import { getAllPregnancyDiary } from '@/constants/pregnancy-diary';
import type { PregnancyWeekPeriod } from '@/types/pregnancy-diary';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { WeekSection } from './WeekSection';

interface PregnancyDiaryScreenState {
  periods: PregnancyWeekPeriod[];
  isLoading: boolean;
}

export class PregnancyDiaryScreen extends Component<
  {},
  PregnancyDiaryScreenState
> {
  constructor(props: {}) {
    super(props);
    this.state = {
      periods: [],
      isLoading: true,
    };
  }

  componentDidMount() {
    this.loadData();
  }

  loadData = () => {
    try {
      // Load mock data (sẽ thay bằng API call sau)
      const periods = getAllPregnancyDiary();
      this.setState({ periods, isLoading: false });
    } catch (error) {
      console.error('[PregnancyDiary] Load data error:', error);
      this.setState({ isLoading: false });
      Alert.alert('Lỗi', 'Không thể tải dữ liệu sổ thai kỳ');
    }
  };

  handleBack = () => {
    router.back();
  };

  handleAddAppointment = (periodId: string) => {
    // TODO: Navigate to add appointment screen
    Alert.alert('Thêm lịch', `Thêm lịch khám cho giai đoạn ${periodId}`);
  };

  handleAddResult = (periodId: string) => {
    // TODO: Navigate to add result screen
    Alert.alert(
      'Thêm kết quả',
      `Thêm kết quả khám cho giai đoạn ${periodId}`
    );
  };

  render() {
    const { periods, isLoading } = this.state;

    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      );
    }

    return (
      <>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent={true}
        />
        <View style={styles.container}>
          {/* Gradient Background - Top only */}
          <LinearGradient
            colors={['rgba(255, 217, 204, 1)', 'rgba(255, 255, 255, 1)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.gradientBackground}
          />

          {/* Header */}
          <View style={styles.header}>
            <BackButton onPress={this.handleBack} />
            <Text style={styles.headerTitle}>Sổ thai kỳ</Text>
            <View style={styles.headerRight} />
          </View>

          {/* Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={true}>
            {periods.map((period) => (
              <WeekSection
                key={period.id}
                period={period}
                onAddAppointment={this.handleAddAppointment}
                onAddResult={this.handleAddResult}
              />
            ))}
          </ScrollView>
        </View>
      </>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: 16,
    color: '#666666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 59, // Match Figma
    paddingBottom: 0,
    backgroundColor: 'transparent',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 24,
    color: '#000000',
  },
  headerRight: {
    width: 40,
    height: 40,
    opacity: 0, // Match Figma
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 123, // Header height + spacing
  },
});

