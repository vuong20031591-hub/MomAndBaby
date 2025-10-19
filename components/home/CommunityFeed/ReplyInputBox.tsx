/**
 * Reply Input Box Component
 * Input box hiển thị bên dưới comment khi reply (Facebook style)
 */

import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Text,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';

interface ReplyInputBoxProps {
  userAvatar: string | null;
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
  mentionName?: string;
}

export const ReplyInputBox: React.FC<ReplyInputBoxProps> = ({
  userAvatar,
  value,
  onChangeText,
  onSubmit,
  onCancel,
  isSubmitting,
  mentionName,
}) => {
  return (
    <View style={styles.container}>
      {/* Avatar */}
      <Image
        source={
          userAvatar
            ? { uri: userAvatar }
            : require('@/assets/images/avatar-default/avatar-default.png')
        }
        style={styles.avatar}
        contentFit="cover"
      />

      {/* Input wrapper */}
      <View style={styles.inputWrapper}>
        {/* Mention tag nếu có */}
        {mentionName && (
          <View style={styles.mentionContainer}>
            <View style={styles.mentionTag}>
              <Text style={styles.mentionText}>@{mentionName}</Text>
            </View>
          </View>
        )}

        {/* Input + icons */}
        <View style={styles.inputRow}>
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder=""
            placeholderTextColor={HomeColors.neutralMain}
            style={styles.input}
            multiline
            maxLength={1000}
            editable={!isSubmitting}
            autoFocus
          />

          {/* Icons */}
          <View style={styles.icons}>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="happy-outline" size={20} color={HomeColors.neutralMain} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="image-outline" size={20} color={HomeColors.neutralMain} />
            </TouchableOpacity>
          </View>

          {/* Send button */}
          {value.trim().length > 0 && (
            <TouchableOpacity
              onPress={onSubmit}
              disabled={isSubmitting}
              style={styles.sendButton}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={HomeColors.primary} />
              ) : (
                <Ionicons name="send" size={22} color={HomeColors.primary} />
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Cancel button */}
      <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
        <Ionicons name="close" size={20} color={HomeColors.neutralMain} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    backgroundColor: HomeColors.neutralN01,
    borderRadius: 12,
    marginTop: Spacing.sm,
    marginLeft: 48, // Indent to align with comment content
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HomeColors.neutralN02,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: HomeColors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HomeColors.neutralN02,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  mentionContainer: {
    paddingHorizontal: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  mentionTag: {
    backgroundColor: '#E7F3FF', // Facebook blue background
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  mentionText: {
    fontSize: FontSizes.caption,
    color: '#1877F2', // Facebook blue
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: FontSizes.body,
    color: HomeColors.neutralN08,
    maxHeight: 80,
    minHeight: 32,
    paddingVertical: Spacing.xs,
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconButton: {
    padding: 4,
  },
  sendButton: {
    padding: 4,
  },
  cancelButton: {
    padding: 4,
    marginTop: 4,
  },
});
