/**
 * Comment Likes Modal
 * Show list of users who liked a comment
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { HomeColors, FontSizes, Spacing } from '@/constants/home';
import PostService from '@/services/post.service';

interface CommentLikesModalProps {
  visible: boolean;
  commentId: string;
  onClose: () => void;
}

interface User {
  _id: string;
  name: string;
  avatar?: string;
}

export const CommentLikesModal: React.FC<CommentLikesModalProps> = ({
  visible,
  commentId,
  onClose,
}) => {
  const [likes, setLikes] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      loadLikes();
    }
  }, [visible, commentId]);

  const loadLikes = async () => {
    try {
      setIsLoading(true);
      const response = await PostService.getCommentLikes(commentId);
      setLikes(response.likes);
    } catch (error) {
      console.error('[CommentLikesModal] Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userItem}>
      <Image
        source={
          item.avatar
            ? { uri: item.avatar }
            : require('@/assets/images/avatar-default/avatar-default.png')
        }
        style={styles.avatar}
        contentFit="cover"
      />
      <Text style={styles.userName}>{item.name}</Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Lượt thích</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={HomeColors.neutralN08} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={HomeColors.primary} />
            </View>
          ) : likes.length > 0 ? (
            <FlatList
              data={likes}
              keyExtractor={(item) => item._id}
              renderItem={renderUser}
              contentContainerStyle={styles.list}
            />
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Chưa có lượt thích</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    backgroundColor: HomeColors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: HomeColors.neutralN02,
  },
  title: {
    fontSize: FontSizes.subtitle,
    fontWeight: '700',
    color: HomeColors.neutralN08,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  loading: {
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  list: {
    padding: Spacing.lg,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HomeColors.neutralN01,
  },
  userName: {
    fontSize: FontSizes.body,
    fontWeight: '600',
    color: HomeColors.neutralN08,
  },
  empty: {
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSizes.body,
    color: HomeColors.neutralMain,
  },
});
