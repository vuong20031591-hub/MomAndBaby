/**
 * Custom Alert Component
 * Thay thế Alert.alert() native với design đồng nhất
 */

import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface CustomAlertProps {
  visible: boolean;
  title?: string;
  message: string;
  buttons?: AlertButton[];
  onDismiss?: () => void;
  icon?: 'success' | 'error' | 'warning' | 'info';
}

const ICON_CONFIG = {
  success: { name: 'checkmark-circle', color: '#10B981', bgColor: '#ECFDF5', size: 36 },
  error: { name: 'close-circle', color: '#EF4444', bgColor: '#FEF2F2', size: 36 },
  warning: { name: 'warning', color: '#F59E0B', bgColor: '#FFFBEB', size: 36 },
  info: { name: 'information-circle', color: '#3B82F6', bgColor: '#EFF6FF', size: 36 },
};

export const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  buttons = [{ text: 'OK', style: 'default' }],
  onDismiss,
  icon,
}) => {
  const handleButtonPress = async (button: AlertButton) => {
    console.log('[CustomAlert] Button pressed:', button.text);
    
    // Dismiss modal trước
    onDismiss?.();
    
    // Đợi một chút để modal đóng mượt
    await new Promise(resolve => setTimeout(resolve, 150));
    
    // Sau đó gọi callback
    try {
      await button.onPress?.();
      console.log('[CustomAlert] Button onPress completed');
    } catch (error) {
      console.error('[CustomAlert] Button onPress error:', error);
    }
  };

  const handleBackdropPress = () => {
    const cancelButton = buttons.find(b => b.style === 'cancel');
    if (cancelButton) {
      handleButtonPress(cancelButton);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleBackdropPress}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleBackdropPress}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => {
            // Prevent backdrop press when tapping alert
            e.stopPropagation && e.stopPropagation();
          }}
        >
          <View style={styles.alertContainer}>
          {/* Icon */}
          {icon && (
            <View style={styles.iconContainer}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: ICON_CONFIG[icon].bgColor },
                ]}
              >
                <Ionicons
                  name={ICON_CONFIG[icon].name as any}
                  size={ICON_CONFIG[icon].size}
                  color={ICON_CONFIG[icon].color}
                />
              </View>
            </View>
          )}

          {/* Title */}
          {title && <Text style={styles.title}>{title}</Text>}

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            {buttons.map((button, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleButtonPress(button)}
                style={[
                  styles.button,
                  button.style === 'cancel' && styles.buttonCancel,
                  button.style === 'destructive' && styles.buttonDestructive,
                  buttons.length === 1 && styles.buttonSingle,
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    button.style === 'cancel' && styles.buttonTextCancel,
                    button.style === 'destructive' && styles.buttonTextDestructive,
                  ]}
                >
                  {button.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

// Alert Manager để dùng như Alert.alert()
interface AlertConfig {
  title?: string;
  message: string;
  buttons?: AlertButton[];
  icon?: 'success' | 'error' | 'warning' | 'info';
}

class AlertManager {
  private static instance: AlertManager;
  private listeners: Array<(config: AlertConfig | null) => void> = [];

  static getInstance(): AlertManager {
    if (!AlertManager.instance) {
      AlertManager.instance = new AlertManager();
    }
    return AlertManager.instance;
  }

  subscribe(listener: (config: AlertConfig | null) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  show(config: AlertConfig) {
    this.listeners.forEach(listener => listener(config));
  }

  hide() {
    this.listeners.forEach(listener => listener(null));
  }
}

// Hook để sử dụng
export const useAlert = () => {
  const [alertConfig, setAlertConfig] = React.useState<AlertConfig | null>(null);

  React.useEffect(() => {
    const unsubscribe = AlertManager.getInstance().subscribe((config) => {
      console.log('[CustomAlert] Config changed:', config ? 'Show alert' : 'Hide alert');
      setAlertConfig(config);
    });
    return unsubscribe;
  }, []);

  const handleDismiss = React.useCallback(() => {
    console.log('[CustomAlert] Dismissing alert');
    AlertManager.getInstance().hide();
  }, []);

  return {
    alertProps: alertConfig
      ? {
          visible: true,
          title: alertConfig.title,
          message: alertConfig.message,
          buttons: alertConfig.buttons,
          icon: alertConfig.icon,
          onDismiss: handleDismiss,
        }
      : { visible: false, message: '', onDismiss: () => {} },
  };
};

// Helper function giống Alert.alert()
export const showAlert = (
  title: string,
  message: string,
  buttons?: AlertButton[],
  icon?: 'success' | 'error' | 'warning' | 'info'
) => {
  AlertManager.getInstance().show({ title, message, buttons, icon });
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  alertContainer: {
    width: 320,
    maxWidth: '90%',
    backgroundColor: HomeColors.white,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: HomeColors.neutralMain,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    borderRadius: 12,
    backgroundColor: HomeColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonSingle: {
    flex: 1,
  },
  buttonCancel: {
    backgroundColor: '#F5F5F5',
    borderWidth: 0,
  },
  buttonDestructive: {
    backgroundColor: HomeColors.redMain,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: HomeColors.white,
  },
  buttonTextCancel: {
    color: HomeColors.neutralN08,
    fontWeight: '600',
  },
  buttonTextDestructive: {
    color: HomeColors.white,
    fontWeight: '600',
  },
});
