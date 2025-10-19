/**
 * PostOptionsModal Component
 * Modal hiển thị tùy chọn cho post (3 chấm menu)
 * Based on Facebook/Instagram patterns
 */

import { showAlert } from '@/components/common/CustomAlert';
import { HomeColors } from '@/constants/home';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActionSheetIOS,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface PostOption {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  destructive?: boolean;
  onPress: () => void;
}

interface PostOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  isOwnPost: boolean;
  postId: string;
  isBookmarked?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onSave?: () => void;
  onReport?: () => void;
  onHide?: () => void;
}

export const PostOptionsModal: React.FC<PostOptionsModalProps> = ({
  visible,
  onClose,
  isOwnPost,
  postId,
  isBookmarked = false,
  onEdit,
  onDelete,
  onSave,
  onReport,
  onHide,
}) => {
  const insets = useSafeAreaInsets();
  
  // Build options based on ownership
  const options: PostOption[] = React.useMemo(() => {
    const opts: PostOption[] = [];

    if (isOwnPost) {
      // Own post options
      if (onEdit) {
        opts.push({
          id: 'edit',
          label: 'Chỉnh sửa bài viết',
          icon: 'create-outline',
          onPress: () => {
            onClose();
            onEdit();
          },
        });
      }

      if (onDelete) {
        opts.push({
          id: 'delete',
          label: 'Xóa bài viết',
          icon: 'trash-outline',
          destructive: true,
          onPress: () => {
            onClose();
            // Show confirmation
            showAlert(
              'Xóa bài viết',
              'Bạn có chắc chắn muốn xóa bài viết này? Hành động này không thể hoàn tác.',
              [
                { text: 'Hủy', style: 'cancel' },
                {
                  text: 'Xóa',
                  style: 'destructive',
                  onPress: onDelete,
                },
              ],
              'warning'
            );
          },
        });
      }
    } else {
      // Others' post options
      if (onSave) {
        opts.push({
          id: 'save',
          label: isBookmarked ? 'Bỏ lưu bài viết' : 'Lưu bài viết',
          icon: isBookmarked ? 'bookmark' : 'bookmark-outline',
          onPress: () => {
            onClose();
            onSave();
          },
        });
      }

      if (onHide) {
        opts.push({
          id: 'hide',
          label: 'Ẩn bài viết',
          icon: 'eye-off-outline',
          onPress: () => {
            onClose();
            onHide();
          },
        });
      }

      if (onReport) {
        opts.push({
          id: 'report',
          label: 'Báo cáo bài viết',
          icon: 'flag-outline',
          destructive: true,
          onPress: () => {
            onReport();
            // Delay close để report modal kịp nhận selectedPost
            setTimeout(onClose, 100);
          },
        });
      }
    }

    return opts;
  }, [isOwnPost, isBookmarked, onEdit, onDelete, onSave, onReport, onHide]);

  // iOS: Use native ActionSheet
  React.useEffect(() => {
    if (Platform.OS === 'ios' && visible) {
      const optionLabels = [...options.map(opt => opt.label), 'Hủy'];
      const destructiveButtonIndex = options.findIndex(opt => opt.destructive);
      const cancelButtonIndex = options.length;

      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: optionLabels,
          cancelButtonIndex,
          destructiveButtonIndex: destructiveButtonIndex >= 0 ? destructiveButtonIndex : undefined,
        },
        (buttonIndex) => {
          if (buttonIndex < options.length) {
            options[buttonIndex].onPress();
          }
          onClose();
        }
      );
    }
  }, [visible, options]);

  // Android: Use custom modal
  if (Platform.OS !== 'android' || !visible) {
    return null;
  }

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
        <View style={styles.modalContainer}>
          <View style={styles.modal}>
            {/* Title */}
            <View style={styles.header}>
              <Text style={styles.title}>Tùy chọn</Text>
            </View>

            {/* Options */}
            <ScrollView 
              style={styles.optionsContainer}
              contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}
            >
              {options.map((option, index) => (
                <React.Fragment key={option.id}>
                  {index > 0 && <View style={styles.separator} />}
                  <TouchableOpacity
                    style={styles.option}
                    onPress={option.onPress}
                    activeOpacity={0.7}
                  >
                    <View style={[
                      styles.iconContainer,
                      option.destructive && styles.iconContainerDestructive,
                    ]}>
                      <Ionicons
                        name={option.icon}
                        size={24}
                        color={option.destructive ? HomeColors.redMain : HomeColors.neutralMain}
                      />
                    </View>
                    <Text style={[
                      styles.optionText,
                      option.destructive && styles.optionTextDestructive,
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                </React.Fragment>
              ))}
            </ScrollView>
          </View>
        </View>
      </View>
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
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: HomeColors.neutralN08,
    textAlign: 'center',
  },
  optionsContainer: {
    maxHeight: 400,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    minHeight: 56,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconContainerDestructive: {
    backgroundColor: '#FEF2F2',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: HomeColors.neutralN08,
  },
  optionTextDestructive: {
    color: HomeColors.redMain,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginLeft: 76,
  },
});
