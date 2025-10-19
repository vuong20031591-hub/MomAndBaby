/**
 * ConversationHistoryScreen
 * Display list of chat conversations
 */

import { BorderRadius, FontSizes, HomeColors, scaleSize, Spacing } from '@/constants/home';
import { chatService } from '@/services';
import type { Conversation } from '@/types/chat';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ConversationHistoryScreenProps {
  onSelectConversation: (conversationId: string) => void;
  onClose: () => void;
}

export default function ConversationHistoryScreen({ onSelectConversation, onClose }: ConversationHistoryScreenProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const data = await chatService.getConversations(1, 50);
      console.log('Conversations data:', data);
      
      // Transform _id to id if needed
      const transformedConversations = data.conversations.map(conv => ({
        ...conv,
        id: (conv as any)._id || conv.id,
      }));
      
      // Filter out empty conversations
      const validConversations = transformedConversations.filter(conv => conv.messageCount > 0);
      console.log('Valid conversations:', validConversations.length);
      setConversations(validConversations);
    } catch (error: any) {
      console.error('Failed to load conversations:', error);
      console.error('Error details:', error.response?.data || error.message);
      Alert.alert('Lỗi', `Không thể tải lịch sử trò chuyện: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: Date) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const handleDeleteConversation = (conv: Conversation) => {
    Alert.alert(
      'Xóa cuộc trò chuyện',
      `Bạn có chắc muốn xóa "${conv.title}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await chatService.deleteConversation(conv.id);
              // Remove from local list
              setConversations(prev => prev.filter(c => c.id !== conv.id));
              Alert.alert('Thành công', 'Đã xóa cuộc trò chuyện');
            } catch (error: any) {
              console.error('Failed to delete:', error);
              Alert.alert('Lỗi', 'Không thể xóa cuộc trò chuyện');
            }
          }
        }
      ]
    );
  };

  const renderConversation = ({ item }: { item: Conversation }) => (
    <View style={styles.conversationCard}>
      <TouchableOpacity
        style={styles.conversationContent}
        onPress={() => {
          onSelectConversation(item.id);
          onClose();
        }}
        activeOpacity={0.7}
      >
        <View style={styles.conversationHeader}>
          <Text style={styles.conversationTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.conversationDate}>
            {formatDate(item.lastMessageAt)}
          </Text>
        </View>
        <Text style={styles.conversationMeta}>
          {item.messageCount} tin nhắn
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteConversation(item)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={20} color="#FF5256" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with gradient */}
      <View style={styles.header}>
        <LinearGradient
          colors={HomeColors.topGradient}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Lịch sử trò chuyện</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={28} color={HomeColors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={HomeColors.primary} />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Chưa có lịch sử trò chuyện</Text>
          <Text style={styles.emptySubtext}>
            Các cuộc trò chuyện của bạn sẽ được hiển thị ở đây
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HomeColors.white,
  },
  header: {
    position: 'relative',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(80),
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    height: scaleSize(80),
  },
  headerTitle: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    color: HomeColors.primary,
    lineHeight: scaleSize(24),
  },
  closeButton: {
    padding: Spacing.xs,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: FontSizes.body03,
    color: HomeColors.neutralMain,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSizes.subtitle03,
    fontWeight: '600',
    color: HomeColors.neutralMain,
    marginBottom: Spacing.sm,
    textAlign: 'center',
    lineHeight: FontSizes.subtitle03 * 1.4,
  },
  emptySubtext: {
    fontSize: FontSizes.body03,
    color: HomeColors.neutralMain,
    textAlign: 'center',
    lineHeight: FontSizes.body03 * 1.5,
  },
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  conversationCard: {
    backgroundColor: HomeColors.white,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  conversationContent: {
    flex: 1,
    padding: Spacing.md,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  conversationTitle: {
    flex: 1,
    fontSize: FontSizes.body03,
    fontWeight: '600',
    color: HomeColors.black,
    lineHeight: scaleSize(20),
  },
  conversationDate: {
    fontSize: FontSizes.caption,
    fontWeight: '400',
    color: HomeColors.neutralMain,
    lineHeight: scaleSize(16),
  },
  conversationMeta: {
    fontSize: FontSizes.caption,
    fontWeight: '400',
    color: HomeColors.neutralMain,
    lineHeight: scaleSize(16),
  },
  deleteButton: {
    padding: Spacing.md,
    paddingRight: Spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
