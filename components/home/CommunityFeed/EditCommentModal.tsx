/**
 * Edit Comment Modal
 * Modal to edit comment content
 */

import { FontSizes, HomeColors, Spacing } from '@/constants/home';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface EditCommentModalProps {
  visible: boolean;
  initialContent: string;
  onClose: () => void;
  onSave: (newContent: string) => Promise<void>;
}

export const EditCommentModal: React.FC<EditCommentModalProps> = ({
  visible,
  initialContent,
  onClose,
  onSave,
}) => {
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!content.trim() || content.trim() === initialContent.trim()) {
      onClose();
      return;
    }

    try {
      setIsSaving(true);
      await onSave(content.trim());
      onClose();
    } catch (error) {
      console.error('[EditCommentModal] Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.modal}>
          <Text style={styles.title}>Chỉnh sửa bình luận</Text>

          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Nội dung bình luận..."
            placeholderTextColor={HomeColors.neutralMain}
            multiline
            maxLength={1000}
            style={styles.input}
            autoFocus
            editable={!isSaving}
          />

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.button, styles.cancelButton]}
              disabled={isSaving}
            >
              <Text style={styles.cancelText}>Hủy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.button, styles.saveButton]}
              disabled={isSaving || !content.trim()}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={HomeColors.white} />
              ) : (
                <Text style={styles.saveText}>Lưu</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    width: '85%',
    backgroundColor: HomeColors.white,
    borderRadius: 16,
    padding: Spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    marginBottom: Spacing.lg,
  },
  input: {
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 12,
    padding: Spacing.md,
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    minHeight: 100,
    maxHeight: 200,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  button: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: HomeColors.neutralN02,
  },
  saveButton: {
    backgroundColor: HomeColors.primary,
  },
  cancelText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    fontWeight: '600',
  },
  saveText: {
    fontSize: FontSizes.body,
    color: HomeColors.white,
    fontWeight: '600',
  },
});

export default EditCommentModal;
