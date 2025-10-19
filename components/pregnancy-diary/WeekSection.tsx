/**
 * Week Section Component
 * Component hiển thị một giai đoạn tuần thai
 */

import type { PregnancyWeekPeriod } from '@/types/pregnancy-diary';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppointmentItem } from './AppointmentItem';

interface WeekSectionProps {
  period: PregnancyWeekPeriod;
  onAddAppointment: (periodId: string) => void;
  onAddResult: (periodId: string) => void;
}

export const WeekSection: React.FC<WeekSectionProps> = ({
  period,
  onAddAppointment,
  onAddResult,
}) => {
  return (
    <View style={styles.container}>
      {/* Week Title */}
      <Text style={styles.weekTitle}>Tuần {period.weekRange}</Text>

      {/* Description + Badge Container */}
      <View style={styles.descriptionContainer}>
        <Text style={styles.description}>{period.description}</Text>

        {/* Appointment Count Badge */}
        <View style={styles.badge}>
          <Text style={styles.badgeNumber}>{period.appointments.length}</Text>
          <Text style={styles.badgeText}>lịch khám</Text>
        </View>
      </View>

      {/* Appointments List */}
      <View style={styles.appointmentsList}>
        {period.appointments.map((appointment) => (
          <AppointmentItem key={appointment.id} appointment={appointment} />
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => onAddResult(period.id)}
          activeOpacity={0.8}>
          <Text style={styles.secondaryButtonText}>Thêm kết quả khám</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => onAddAppointment(period.id)}
          activeOpacity={0.8}>
          <Text style={styles.primaryButtonText}>Thêm lịch</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 0,
    marginBottom: 24,
  },
  weekTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 24,
    color: '#000000',
    marginBottom: 16,
  },
  descriptionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 23,
    marginBottom: 16,
  },
  description: {
    flex: 1,
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 24,
    color: '#000000',
  },
  badge: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 9,
    backgroundColor: '#F7F7F7',
    borderRadius: 16,
    width: 80,
  },
  badgeNumber: {
    fontFamily: 'Inter',
    fontWeight: '900',
    fontSize: 40,
    lineHeight: 48,
    color: '#000000',
    textAlign: 'center',
  },
  badgeText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#000000',
    textAlign: 'center',
  },
  appointmentsList: {
    gap: 4,
    marginBottom: 16,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 32,
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#576375',
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 32,
    backgroundColor: '#FFF4F0',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FF5256',
  },
});

