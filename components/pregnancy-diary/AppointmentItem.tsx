/**
 * Appointment Item Component
 * Component hiển thị một lịch khám
 */

import type { PregnancyAppointment } from '@/types/pregnancy-diary';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

interface AppointmentItemProps {
  appointment: PregnancyAppointment;
}

export const AppointmentItem: React.FC<AppointmentItemProps> = ({
  appointment,
}) => {
  // Format date to DD/MM/YYYY
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <Text style={styles.text}>
      {formatDate(appointment.date)}: {appointment.description}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#000000',
  },
});

