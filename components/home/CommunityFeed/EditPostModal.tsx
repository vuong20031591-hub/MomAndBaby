/**
 * EditPostModal Component
 * Modal chỉnh sửa bài viết với đầy đủ tính năng
 */

import { showAlert } from '@/components/common/CustomAlert';
import { HomeColors } from '@/constants/home';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface EditPostModalProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
  initialContent: string;
  initialImages?: string[];
  initialVisibility?: 'public' | 'family' | 'private';
  initialAllowComments?: boolean;
  onSave: (data: {
    content: string;
    images?: string[];
    visibility: 'public' | 'family' | 'private';
    allowComments: boolean;
  }) => Promise<void>;
}

interface VisibilityOption {
  value: 'public' | 'family' | 'private';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

const VISIBILITY_OPTIONS: VisibilityOption[] = [
  {
    value: 'public',
    label: 'Công khai',
    icon: 'earth',
    description: 'Mọi người có thể xem',
  },
  {
    value: 'family',
    label: 'Gia đình',
    icon: 'people',
    description: 'Chỉ gia đình có thể xem',
  },
  {
    value: 'private',
    label: 'Riêng tư',
    icon: 'lock-closed',
    description: 'Chỉ mình tôi có thể xem',
  },
];

export const EditPostModal: React.FC<EditPostModalProps> = ({
  visible,
  onClose,
  postId,
  initialContent,
  initialImages = [],
  initialVisibility = 'public',
  initialAllowComments = true,
  onSave,
}) => {
  const insets = useSafeAreaInsets();
  
  const [content, setContent] = useState(initialContent);
  const [images, setImages] = useState<string[]>(initialImages);
  const [visibility, setVisibility] = useState<'public' | 'family' | 'private'>(initialVisibility);
  const [allowComments, setAllowComments] = useState(initialAllowComments);
  const [isSaving, setIsSaving] = useState(false);
  const [showVisibilityPicker, setShowVisibilityPicker] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      setContent(initialContent);
      setImages(initialImages);
      setVisibility(initialVisibility);
      setAllowComments(initialAllowComments);
    }
  }, [visible, initialContent, initialImages, initialVisibility, initialAllowComments]);

  // Handle pick image
  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        showAlert('Cần quyền truy cập', 'Vui lòng cấp quyền truy cập thư viện ảnh', undefined, 'warning');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 5 - images.length,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map(asset => asset.uri);
        setImages([...images, ...newImages]);
      }
    } catch (error) {
      console.error('[EditPostModal] Error picking image:', error);
      showAlert('Lỗi', 'Không thể chọn ảnh', undefined, 'error');
    }
  };

  // Handle remove image
  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  // Handle save
  const handleSave = async () => {
    if (!content.trim()) {
      showAlert('Thiếu nội dung', 'Vui lòng nhập nội dung bài viết', undefined, 'warning');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        content: content.trim(),
        images,
        visibility,
        allowComments,
      });
      onClose();
    } catch (error: any) {
      console.error('[EditPostModal] Save error:', error);
      showAlert('Lỗi', error.message || 'Không thể cập nhật bài viết', undefined, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Get current visibility option
  const currentVisibilityOption = VISIBILITY_OPTIONS.find(opt => opt.value === visibility) || VISIBILITY_OPTIONS[0];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} disabled={isSaving}>
            <Text style={styles.cancelButton}>Hủy</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Chỉnh sửa bài viết</Text>
          <TouchableOpacity onPress={handleSave} disabled={isSaving || !content.trim()}>
            {isSaving ? (
              <ActivityIndicator size="small" color={HomeColors.primaryMain} />
            ) : (
              <Text style={[styles.saveButton, (!content.trim()) && styles.saveButtonDisabled]}>
                Lưu
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Content Input */}
          <TextInput
            style={styles.textInput}
            placeholder="Bạn đang nghĩ gì?"
            placeholderTextColor={HomeColors.neutralMain}
            value={content}
            onChangeText={setContent}
            multiline
            autoFocus
            editable={!isSaving}
          />

          {/* Images */}
          {images.length > 0 && (
            <View style={styles.imagesContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {images.map((imageUri, index) => (
                  <View key={index} style={styles.imageWrapper}>
                    <Image source={{ uri: imageUri }} style={styles.image} />
                    {!isSaving && (
                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={() => handleRemoveImage(index)}
                      >
                        <Ionicons name="close-circle" size={24} color={HomeColors.white} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Add Image Button */}
          {images.length < 5 && !isSaving && (
            <TouchableOpacity style={styles.addImageButton} onPress={handlePickImage}>
              <Ionicons name="image-outline" size={24} color={HomeColors.primaryMain} />
              <Text style={styles.addImageText}>Thêm ảnh ({images.length}/5)</Text>
            </TouchableOpacity>
          )}

          {/* Divider */}
          <View style={styles.divider} />

          {/* Visibility Selector */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowVisibilityPicker(!showVisibilityPicker)}
            disabled={isSaving}
          >
            <View style={styles.settingLeft}>
              <Ionicons name={currentVisibilityOption.icon} size={24} color={HomeColors.neutralMain} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Quyền riêng tư</Text>
                <Text style={styles.settingValue}>{currentVisibilityOption.label}</Text>
              </View>
            </View>
            <Ionicons 
              name={showVisibilityPicker ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={HomeColors.neutralMain} 
            />
          </TouchableOpacity>

          {/* Visibility Options */}
          {showVisibilityPicker && (
            <View style={styles.visibilityOptionsContainer}>
              {VISIBILITY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.visibilityOption,
                    visibility === option.value && styles.visibilityOptionSelected,
                  ]}
                  onPress={() => {
                    setVisibility(option.value);
                    setShowVisibilityPicker(false);
                  }}
                  disabled={isSaving}
                >
                  <Ionicons 
                    name={option.icon} 
                    size={24} 
                    color={visibility === option.value ? HomeColors.primaryMain : HomeColors.neutralMain} 
                  />
                  <View style={styles.visibilityTextContainer}>
                    <Text style={[
                      styles.visibilityLabel,
                      visibility === option.value && styles.visibilityLabelSelected,
                    ]}>
                      {option.label}
                    </Text>
                    <Text style={styles.visibilityDescription}>{option.description}</Text>
                  </View>
                  {visibility === option.value && (
                    <Ionicons name="checkmark-circle" size={24} color={HomeColors.primaryMain} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Allow Comments Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons 
                name={allowComments ? "chatbubble" : "chatbubble-outline"} 
                size={24} 
                color={HomeColors.neutralMain} 
              />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Cho phép bình luận</Text>
                <Text style={styles.settingDescription}>
                  {allowComments ? 'Mọi người có thể bình luận' : 'Tắt bình luận'}
                </Text>
              </View>
            </View>
            <Switch
              value={allowComments}
              onValueChange={setAllowComments}
              trackColor={{ false: '#E5E5E5', true: HomeColors.primaryLight }}
              thumbColor={allowComments ? HomeColors.primaryMain : '#f4f3f4'}
              disabled={isSaving}
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HomeColors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: HomeColors.neutralN08,
  },
  cancelButton: {
    fontSize: 16,
    fontWeight: '500',
    color: HomeColors.neutralMain,
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: HomeColors.primaryMain,
  },
  saveButtonDisabled: {
    color: HomeColors.neutralLight,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  textInput: {
    fontSize: 16,
    lineHeight: 24,
    color: HomeColors.neutralN08,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  imagesContainer: {
    marginTop: 16,
  },
  imageWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
  },
  addImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginTop: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: HomeColors.primaryLight,
    borderStyle: 'dashed',
  },
  addImageText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: HomeColors.primaryMain,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 24,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: HomeColors.neutralN08,
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 14,
    color: HomeColors.neutralMain,
  },
  settingDescription: {
    fontSize: 14,
    color: HomeColors.neutralMain,
  },
  visibilityOptionsContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 8,
  },
  visibilityOptionSelected: {
    backgroundColor: HomeColors.primaryLight,
    borderWidth: 2,
    borderColor: HomeColors.primaryMain,
  },
  visibilityTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  visibilityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: HomeColors.neutralN08,
    marginBottom: 2,
  },
  visibilityLabelSelected: {
    color: HomeColors.primaryMain,
  },
  visibilityDescription: {
    fontSize: 14,
    color: HomeColors.neutralMain,
  },
});
