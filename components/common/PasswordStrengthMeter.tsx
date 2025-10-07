/**
 * Password Strength Meter Component
 * Hiển thị độ mạnh mật khẩu và checklist yêu cầu
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { scaleSize } from '@/constants/signup';

interface PasswordRequirement {
  label: string;
  met: boolean;
}

interface PasswordStrengthMeterProps {
  password: string;
}

export class PasswordStrengthMeter extends React.Component<PasswordStrengthMeterProps> {
  calculateStrength = (): { strength: number; label: string; color: string } => {
    const { password } = this.props;
    let strength = 0;

    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/\d/.test(password)) strength += 25;
    
    const specialChars = password.match(/[!@#$%^&*(),.?":{}|<>]/g);
    if (specialChars && specialChars.length === 1) strength += 25;

    let label = 'Rất yếu';
    let color = '#e93e32';

    if (strength >= 75) {
      label = 'Mạnh';
      color = '#41b14f';
    } else if (strength >= 50) {
      label = 'Trung bình';
      color = '#f88040';
    } else if (strength >= 25) {
      label = 'Yếu';
      color = '#e93e32';
    }

    return { strength, label, color };
  };

  getRequirements = (): PasswordRequirement[] => {
    const { password } = this.props;

    return [
      {
        label: 'Ít nhất 8 ký tự',
        met: password.length >= 8,
      },
      {
        label: 'Ít nhất 1 chữ in hoa',
        met: /[A-Z]/.test(password),
      },
      {
        label: 'Ít nhất 1 chữ số',
        met: /\d/.test(password),
      },
      {
        label: 'Đúng 1 ký tự đặc biệt',
        met: (() => {
          const specialChars = password.match(/[!@#$%^&*(),.?":{}|<>]/g);
          return specialChars !== null && specialChars.length === 1;
        })(),
      },
    ];
  };

  render() {
    const { password } = this.props;

    if (!password) {
      return null;
    }

    const { strength, label, color } = this.calculateStrength();
    const requirements = this.getRequirements();

    return (
      <View style={styles.container}>
        {/* Strength Meter */}
        <View style={styles.strengthMeterContainer}>
          <Text style={styles.strengthLabel}>Độ mạnh:</Text>
          <View style={styles.strengthBarContainer}>
            <View style={[styles.strengthBar, { width: `${strength}%`, backgroundColor: color }]} />
          </View>
          <Text style={[styles.strengthText, { color }]}>{label}</Text>
        </View>

        {/* Requirements Checklist */}
        <View style={styles.requirementsContainer}>
          {requirements.map((req, index) => (
            <View key={index} style={styles.requirementItem}>
              <Text style={[styles.requirementIcon, req.met && styles.requirementIconMet]}>
                {req.met ? '✓' : '○'}
              </Text>
              <Text style={[styles.requirementText, req.met && styles.requirementTextMet]}>
                {req.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    marginTop: scaleSize(8),
    padding: scaleSize(12),
    backgroundColor: '#f9f9f9',
    borderRadius: scaleSize(8),
  },
  strengthMeterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scaleSize(12),
  },
  strengthLabel: {
    fontSize: scaleSize(12),
    color: '#666',
    marginRight: scaleSize(8),
  },
  strengthBarContainer: {
    flex: 1,
    height: scaleSize(6),
    backgroundColor: '#e0e0e0',
    borderRadius: scaleSize(3),
    overflow: 'hidden',
  },
  strengthBar: {
    height: '100%',
    borderRadius: scaleSize(3),
    transition: 'width 0.3s ease-in-out',
  },
  strengthText: {
    fontSize: scaleSize(12),
    fontWeight: '600',
    marginLeft: scaleSize(8),
    minWidth: scaleSize(70),
  },
  requirementsContainer: {
    gap: scaleSize(6),
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requirementIcon: {
    fontSize: scaleSize(14),
    color: '#e93e32',
    marginRight: scaleSize(8),
    width: scaleSize(16),
  },
  requirementIconMet: {
    color: '#41b14f',
  },
  requirementText: {
    fontSize: scaleSize(12),
    color: '#666',
  },
  requirementTextMet: {
    color: '#41b14f',
    textDecorationLine: 'line-through',
  },
});

