/**
 * PostReportModal Component
 * Facebook-inspired report post UI
 */

import { showAlert } from '@/components/common/CustomAlert';
import { HomeColors } from '@/constants/home';
import { REPORT_REASONS, ReportReason } from '@/constants/report-reasons';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface PostReportModalProps {
  visible: boolean;
  postId: string;
  onClose: () => void;
  onSubmit: (reason: string, details?: string) => Promise<void>;
}

export const PostReportModal: React.FC<PostReportModalProps> = ({
  visible,
  postId,
  onClose,
  onSubmit,
}) => {
  const insets = useSafeAreaInsets();
  
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (!visible) {
      setTimeout(() => {
        setSelectedReason(null);
        setDetails('');
        setIsSubmitting(false);
      }, 300);
    }
  }, [visible]);

  const handleSelectReason = (reason: ReportReason) => {
    setSelectedReason(reason);
    if (reason.id !== 'other') {
      setDetails('');
    }
  };

  const handleSubmit = async () => {
    if (!selectedReason) return;

    if (selectedReason.id === 'other' && !details.trim()) {
      showAlert('Lỗi', 'Vui lòng nhập lý do cụ thể', undefined, 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        selectedReason.backendValue,
        selectedReason.id === 'other' ? details.trim() : undefined
      );
      onClose();
    } catch (error) {
      // Error handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitDisabled = !selectedReason || 
    (selectedReason?.id === 'other' && !details.trim()) ||
    isSubmitting;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        
        <View style={[styles.modalContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.modal}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Báo cáo</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={24} color={HomeColors.neutralN08} />
              </TouchableOpacity>
            </View>

            {/* Description */}
            <Text style={styles.description}>
              Vui lòng cho chúng tôi biết lý do bạn báo cáo bài viết này
            </Text>

            {/* Options List */}
            <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
              {REPORT_REASONS.map((reason, index) => (
                <React.Fragment key={reason.id}>
                  <TouchableOpacity
                    style={[
                      styles.option,
                      selectedReason?.id === reason.id && styles.optionSelected,
                    ]}
                    onPress={() => handleSelectReason(reason)}
                    activeOpacity={0.7}
                  >
                    {/* Radio Button */}
                    <View style={styles.radioContainer}>
                      <View style={[
                        styles.radioOuter,
                        selectedReason?.id === reason.id && styles.radioOuterSelected,
                      ]}>
                        {selectedReason?.id === reason.id && (
                          <View style={styles.radioInner} />
                        )}
                      </View>
                    </View>

                    {/* Label & Description */}
                    <View style={styles.optionContent}>
                      <Text style={styles.optionLabel}>{reason.label}</Text>
                      {reason.description && (
                        <Text style={styles.optionDescription}>{reason.description}</Text>
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Show textarea for "Lý do khác" */}
                  {selectedReason?.id === 'other' && reason.id === 'other' && (
                    <View style={styles.detailsContainer}>
                      <TextInput
                        style={styles.detailsInput}
                        placeholder="Nhập lý do cụ thể (bắt buộc)"
                        placeholderTextColor={HomeColors.neutralMain}
                        value={details}
                        onChangeText={setDetails}
                        multiline
                        numberOfLines={4}
                        maxLength={500}
                        textAlignVertical="top"
                      />
                      <Text style={styles.charCount}>{details.length}/500</Text>
                    </View>
                  )}

                  {index < REPORT_REASONS.length - 1 && <View style={styles.separator} />}
                </React.Fragment>
              ))}
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  isSubmitDisabled && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={isSubmitDisabled}
                activeOpacity={0.8}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={HomeColors.white} size="small" />
                ) : (
                  <Text style={[
                    styles.submitButtonText,
                    isSubmitDisabled && styles.submitButtonTextDisabled,
                  ]}>
                    Gửi báo cáo
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: HomeColors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: HomeColors.neutralN08,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: HomeColors.neutralMain,
    paddingHorizontal: 20,
    paddingVertical: 16,
    lineHeight: 20,
  },
  optionsContainer: {
    maxHeight: 450,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 16,
    paddingHorizontal: 20,
    minHeight: 60,
  },
  optionSelected: {
    backgroundColor: '#F0F9FF',
  },
  radioContainer: {
    paddingTop: 2,
    marginRight: 16,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: HomeColors.neutralN03,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: HomeColors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: HomeColors.primary,
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: HomeColors.neutralN08,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
    color: HomeColors.neutralMain,
    lineHeight: 18,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginLeft: 60,
  },
  detailsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingLeft: 60,
  },
  detailsInput: {
    borderWidth: 1,
    borderColor: HomeColors.neutralN03,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: HomeColors.neutralN08,
    minHeight: 100,
    backgroundColor: HomeColors.white,
  },
  charCount: {
    fontSize: 12,
    color: HomeColors.neutralMain,
    textAlign: 'right',
    marginTop: 4,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  submitButton: {
    backgroundColor: HomeColors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  submitButtonDisabled: {
    backgroundColor: HomeColors.neutralN02,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: HomeColors.white,
  },
  submitButtonTextDisabled: {
    color: HomeColors.neutralMain,
  },
});
