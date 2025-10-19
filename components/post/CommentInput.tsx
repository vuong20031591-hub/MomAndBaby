/**
 * Comment Input Component
 */

import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, Spacing } from '@/constants/home';

interface CommentInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  value,
  onChangeText,
  onSubmit,
  isSubmitting = false,
}) => {
  const canSubmit = value.trim().length > 0 && !isSubmitting;

  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Viết bình luận..."
        placeholderTextColor={HomeColors.neutralMain}
        multiline
        maxLength={1000}
        style={styles.input}
        editable={!isSubmitting}
      />

      <TouchableOpacity
        onPress={onSubmit}
        disabled={!canSubmit}
        style={[styles.button, canSubmit && styles.buttonActive]}
      >
        {isSubmitting ? (
          <ActivityIndicator size="small" color={HomeColors.white} />
        ) : (
          <Ionicons
            name="send"
            size={20}
            color={canSubmit ? HomeColors.white : HomeColors.neutralN03}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: HomeColors.white,
    borderTopWidth: 1,
    borderTopColor: HomeColors.neutralN02,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  input: {
    flex: 1,
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: HomeColors.neutralN08,
    maxHeight: 100,
    minHeight: 40,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HomeColors.neutralN02,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: HomeColors.primary,
  },
});
