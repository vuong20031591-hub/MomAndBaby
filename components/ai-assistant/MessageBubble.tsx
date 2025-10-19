/**
 * MessageBubble Component
 * Display a chat message bubble (user or assistant)
 */

import { HomeColors, scaleSize, Spacing, FontSizes, BorderRadius } from '@/constants/home';
import type { ChatMessage } from '@/types/chat';
import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { stripMarkdown } from '@/utils/markdown';

interface MessageBubbleProps {
  message: ChatMessage;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  
  // Strip markdown from AI responses for clean display
  const displayText = isUser ? message.content : stripMarkdown(message.content);

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.assistantContainer]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        <Text 
          style={[styles.text, isUser ? styles.userText : styles.assistantText]}
          allowFontScaling={false}
        >
          {displayText}
        </Text>
        
        {/* Timestamp */}
        <Text 
          style={[styles.timestamp, isUser ? styles.userTimestamp : styles.assistantTimestamp]}
          allowFontScaling={false}
        >
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </View>
  );
}

function formatTime(date: Date): string {
  const now = new Date();
  const messageDate = new Date(date);
  const diffMs = now.getTime() - messageDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Vừa xong';
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays < 7) return `${diffDays} ngày trước`;
  
  return messageDate.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  assistantContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    paddingVertical: scaleSize(10),
    paddingHorizontal: scaleSize(14),
    borderRadius: BorderRadius.lg,
  },
  userBubble: {
    backgroundColor: HomeColors.primary,
    borderBottomRightRadius: scaleSize(4),
  },
  assistantBubble: {
    backgroundColor: HomeColors.neutralN01,
    borderBottomLeftRadius: scaleSize(4),
  },
  text: {
    fontSize: FontSizes.body03,
    lineHeight: scaleSize(21),
    fontWeight: '400',
    marginBottom: scaleSize(4),
    textAlign: 'left',
    includeFontPadding: false,
  },
  userText: {
    color: HomeColors.white,
  },
  assistantText: {
    color: HomeColors.black,
  },
  timestamp: {
    fontSize: FontSizes.caption,
    lineHeight: scaleSize(16),
    fontWeight: '400',
  },
  userTimestamp: {
    color: HomeColors.white,
    opacity: 0.7,
    textAlign: 'right',
  },
  assistantTimestamp: {
    color: HomeColors.neutralMain,
    textAlign: 'left',
  },
});
