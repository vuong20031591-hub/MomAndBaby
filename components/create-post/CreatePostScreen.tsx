/**
 * CreatePostScreen Component
 * Màn hình thêm bài viết
 */

import { BackButton } from '@/components/common';
import {
    CreatePostBorderRadius,
    CreatePostColors,
    CreatePostDimensions,
    CreatePostFontSizes,
    CreatePostSpacing,
    CreatePostText,
    scaleSize
} from '@/constants/create-post';
import AuthService from '@/services/auth.service';
import PostService from '@/services/post.service';
import { CreatePostProps, CreatePostState } from '@/types/create-post';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Camera Icon
const CameraIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.76 22h10.48c2.76 0 3.86-1.69 3.99-3.75l.52-8.26A3.753 3.753 0 0 0 18 6c-.61 0-1.17-.35-1.45-.89l-.72-1.45C15.37 2.75 14.17 2 13.15 2h-2.29c-1.03 0-2.23.75-2.69 1.66l-.72 1.45C7.17 5.65 6.61 6 6 6 3.83 6 2.11 7.83 2.25 9.99l.52 8.26C2.89 20.31 4 22 6.76 22Z"
      stroke={CreatePostColors.neutralMain}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M10.5 8h3M12 18c1.79 0 3.25-1.46 3.25-3.25S13.79 11.5 12 11.5s-3.25 1.46-3.25 3.25S10.21 18 12 18Z"
      stroke={CreatePostColors.neutralMain}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Emoji Icon
const EmojiIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
      stroke={CreatePostColors.neutralMain}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M15.5 9.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8.5 9.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8.4 13.3h7.2c.5 0 .9.4.9.9 0 2.49-2.01 4.5-4.5 4.5s-4.5-2.01-4.5-4.5c0-.5.4-.9.9-.9Z"
      stroke={CreatePostColors.neutralMain}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * CreatePostScreen Component
 */
export class CreatePostScreen extends Component<CreatePostProps, CreatePostState> {
  private textInputRef = React.createRef<TextInput>();

  constructor(props: CreatePostProps) {
    super(props);
    this.state = {
      content: '',
      images: [],
      isLoading: false,
      error: null,
      isUploading: false,
      userName: '',
      userAvatar: null,
    };
  }

  async componentDidMount() {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Cần quyền truy cập', 'Vui lòng cấp quyền truy cập thư viện ảnh để tải ảnh lên.');
    }

    // Load user info
    await this.loadUserInfo();
  }

  loadUserInfo = async () => {
    try {
      const userInfo = await AuthService.getCurrentUser();
      this.setState({
        userName: userInfo.name || 'Người dùng',
        userAvatar: userInfo.avatar || null,
      });
    } catch (error: any) {
      console.error('[CreatePost] Load user error:', error);
      this.setState({
        userName: 'Người dùng',
        userAvatar: null,
      });
    }
  };

  handleBack = () => {
    const { content, images } = this.state;
    if (content.trim() || images.length > 0) {
      Alert.alert(
        'Hủy bài viết?',
        'Bạn có chắc muốn hủy? Nội dung sẽ không được lưu.',
        [
          { text: 'Tiếp tục viết', style: 'cancel' },
          { text: 'Hủy bỏ', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  validatePost = (): string | null => {
    const { content, images } = this.state;

    if (!content.trim() && images.length === 0) {
      return 'Vui lòng nhập nội dung hoặc thêm ảnh';
    }

    if (content.length > 5000) {
      return 'Nội dung không được vượt quá 5000 ký tự';
    }

    if (images.length > 10) {
      return 'Chỉ được tải lên tối đa 10 ảnh';
    }

    return null;
  };

  handlePost = async () => {
    const { content, images, isLoading } = this.state;

    if (isLoading) return;

    // Validate
    const validationError = this.validatePost();
    if (validationError) {
      Alert.alert('Lỗi', validationError);
      return;
    }

    try {
      console.log('[CreatePost] Starting post creation process');
      this.setState({ isLoading: true, error: null, isUploading: false });

      // Upload images first if any
      let imageUrls: string[] = [];
      if (images.length > 0) {
        console.log('[CreatePost] Starting image upload phase');
        this.setState({ isUploading: true });

        try {
          imageUrls = await this.uploadImages();
          console.log('[CreatePost] Image upload completed, URLs:', imageUrls);
        } catch (uploadError: any) {
          console.error('[CreatePost] Image upload failed:', uploadError);
          this.setState({ isUploading: false });
          throw new Error(`Lỗi tải ảnh: ${uploadError.message}`);
        }

        this.setState({ isUploading: false });
      }

      // Create post
      console.log('[CreatePost] Creating post with data:', {
        contentLength: content.trim().length,
        imageCount: imageUrls.length,
      });

      await PostService.createPost({
        content: content.trim(),
        images: imageUrls,
        visibility: 'public',
        allowComments: true,
      });

      console.log('[CreatePost] Post created successfully');
      Alert.alert('Thành công', 'Đã đăng bài viết thành công!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.error('[CreatePost] Post creation error:', error);
      console.error('[CreatePost] Error type:', typeof error);
      console.error('[CreatePost] Error message:', error?.message);
      console.error('[CreatePost] Error stack:', error?.stack);

      // Determine error message based on error type
      let errorMessage = 'Đã xảy ra lỗi khi đăng bài';

      if (error?.message) {
        if (error.message.includes('Lỗi tải ảnh')) {
          errorMessage = error.message;
        } else if (error.message.includes('Network request failed')) {
          errorMessage = 'Lỗi kết nối mạng. Vui lòng kiểm tra internet và thử lại.';
        } else if (error.message.includes('authentication')) {
          errorMessage = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
        } else if (error.message.includes('validation')) {
          errorMessage = 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại nội dung.';
        } else {
          errorMessage = error.message;
        }
      }

      this.setState({
        error: errorMessage,
        isUploading: false,
      });

      Alert.alert('Lỗi', errorMessage);
    } finally {
      this.setState({ isLoading: false, isUploading: false });
    }
  };

  uploadImages = async (): Promise<string[]> => {
    const { images } = this.state;

    try {
      console.log('[CreatePost] Starting image upload process');
      console.log('[CreatePost] Number of images to upload:', images.length);

      if (!images || images.length === 0) {
        console.log('[CreatePost] No images to upload');
        return [];
      }

      // Validate images before upload
      const validImages = images.filter(image => {
        if (!image.uri) {
          console.error('[CreatePost] Image missing URI:', image);
          return false;
        }
        return true;
      });

      if (validImages.length === 0) {
        throw new Error('Không có ảnh hợp lệ để tải lên.');
      }

      console.log('[CreatePost] Valid images count:', validImages.length);

      // Prepare images for upload
      const imagesToUpload = validImages.map((image, index) => ({
        uri: image.uri,
        fileName: image.fileName || `photo-${Date.now()}-${index}.jpg`,
      }));

      console.log('[CreatePost] Prepared images for upload:', imagesToUpload.map(img => ({
        fileName: img.fileName,
        uri: img.uri.substring(0, 50) + '...'
      })));

      // Upload all images at once
      const urls = await PostService.uploadImages(imagesToUpload);

      console.log('[CreatePost] Upload completed successfully');
      console.log('[CreatePost] Received URLs:', urls);

      if (!urls || urls.length === 0) {
        throw new Error('Server không trả về URL ảnh.');
      }

      return urls;
    } catch (error: any) {
      console.error('[CreatePost] Upload error occurred:', error);
      console.error('[CreatePost] Error type:', typeof error);
      console.error('[CreatePost] Error message:', error?.message);
      console.error('[CreatePost] Error stack:', error?.stack);

      // Try to extract meaningful error information safely
      let errorDetails = {};
      try {
        errorDetails = {
          message: error?.message || 'No message',
          name: error?.name || 'Unknown error',
          type: typeof error,
          hasStack: !!error?.stack,
        };

        // Only log if we have meaningful details
        if (errorDetails.message !== 'No message') {
          console.error('[CreatePost] Error details object:', JSON.stringify(errorDetails, null, 2));
        }
      } catch (detailError) {
        console.error('[CreatePost] Could not extract error details:', detailError);
        errorDetails = { extractionFailed: true };
      }

      // Re-throw with original message if available, otherwise use generic message
      const errorMessage = error?.message || 'Không thể tải ảnh lên. Vui lòng thử lại.';
      throw new Error(errorMessage);
    }
  };

  handleAddImage = async () => {
    const { images } = this.state;

    if (images.length >= 10) {
      Alert.alert('Giới hạn ảnh', 'Chỉ được tải lên tối đa 10 ảnh');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 10 - images.length,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map((asset) => ({
          uri: asset.uri,
          fileName: asset.fileName || undefined,
          type: asset.type,
          fileSize: asset.fileSize,
          width: asset.width,
          height: asset.height,
        }));

        this.setState({
          images: [...images, ...newImages].slice(0, 10),
        });
      }
    } catch (error) {
      console.error('[CreatePost] Image picker error:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh. Vui lòng thử lại.');
    }
  };

  handleRemoveImage = (index: number) => {
    const { images } = this.state;
    this.setState({
      images: images.filter((_, i) => i !== index),
    });
  };

  handleAddEmoji = () => {
    // Focus vào TextInput để mở keyboard emoji của hệ điều hành
    this.textInputRef.current?.focus();
  };

  render() {
    const { content, images, isLoading, isUploading, userName, userAvatar } = this.state;
    const characterCount = content.length;
    const maxCharacters = 5000;

    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        <StatusBar barStyle="dark-content" />

        {/* Gradient Header Background */}
        <LinearGradient
          colors={[CreatePostColors.gradientStart, CreatePostColors.gradientEnd]}
          locations={[0, 1]}
          style={styles.topGradient}
        />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />
          <Text style={styles.title}>{CreatePostText.title}</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Content */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* User Info */}
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Image 
                source={userAvatar ? { uri: userAvatar } : require('@/assets/images/avatar-default/avatar-default.png')} 
                style={styles.avatarImage} 
              />
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.subtitle}>{CreatePostText.subtitle}</Text>
            </View>
          </View>

          {/* Text Input */}
          <TextInput
            ref={this.textInputRef}
            style={styles.textInput}
            placeholder={CreatePostText.placeholder}
            placeholderTextColor={CreatePostColors.textPlaceholder}
            multiline
            value={content}
            onChangeText={(text) => this.setState({ content: text })}
            autoFocus
            editable={!isLoading}
          />

          {/* Character Counter */}
          {characterCount > 0 && (
            <Text
              style={[
                styles.characterCounter,
                characterCount > maxCharacters && styles.characterCounterError,
              ]}>
              {characterCount} / {maxCharacters}
            </Text>
          )}

          {/* Image Preview Grid */}
          {images.length > 0 && (
            <View style={styles.imageGrid}>
              {images.map((image, index) => (
                <View key={index} style={styles.imagePreviewContainer}>
                  <Image source={{ uri: image.uri }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => this.handleRemoveImage(index)}>
                    <Text style={styles.removeImageText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Image Count */}
          {images.length > 0 && (
            <Text style={styles.imageCount}>
              {images.length} / 10 ảnh
            </Text>
          )}

          {/* Uploading Indicator */}
          {isUploading && (
            <View style={styles.uploadingContainer}>
              <ActivityIndicator size="small" color={CreatePostColors.buttonGradient[0]} />
              <Text style={styles.uploadingText}>Đang tải ảnh lên...</Text>
            </View>
          )}
        </ScrollView>

        {/* Bottom Toolbar */}
        <View style={styles.toolbar}>
          {/* Camera Icon */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={this.handleAddImage}
            activeOpacity={0.7}
            disabled={isLoading || images.length >= 10}>
            <CameraIcon size={scaleSize(CreatePostDimensions.iconSize)} />
          </TouchableOpacity>

          {/* Emoji Icon */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={this.handleAddEmoji}
            activeOpacity={0.7}
            disabled={isLoading}>
            <EmojiIcon size={scaleSize(CreatePostDimensions.iconSize)} />
          </TouchableOpacity>

          {/* Post Button */}
          <TouchableOpacity
            style={[styles.postButton, isLoading && styles.postButtonDisabled]}
            onPress={this.handlePost}
            activeOpacity={0.8}
            disabled={isLoading}>
            <LinearGradient
              colors={
                isLoading
                  ? (['#CCCCCC', '#AAAAAA'] as const)
                  : CreatePostColors.buttonGradient
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.postButtonGradient}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.postButtonText}>{CreatePostText.buttonText}</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CreatePostColors.background,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(CreatePostDimensions.headerHeight),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: scaleSize(CreatePostSpacing.headerPaddingTop),
    paddingHorizontal: scaleSize(CreatePostSpacing.headerPaddingHorizontal),
    paddingBottom: scaleSize(16),
  },
  headerRight: {
    width: scaleSize(40),
  },
  title: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(CreatePostFontSizes.title),
    lineHeight: scaleSize(CreatePostFontSizes.title * 1.2),
    color: CreatePostColors.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(CreatePostSpacing.userInfoGap),
    paddingHorizontal: scaleSize(CreatePostSpacing.contentPaddingHorizontal),
    marginTop: scaleSize(16),
  },
  avatar: {
    width: scaleSize(CreatePostDimensions.avatarSize),
    height: scaleSize(CreatePostDimensions.avatarSize),
    borderRadius: scaleSize(CreatePostBorderRadius.avatar),
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: scaleSize(CreatePostBorderRadius.avatar),
  },
  userDetails: {
    gap: scaleSize(CreatePostSpacing.userInfoVerticalGap),
  },
  userName: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(CreatePostFontSizes.userName),
    lineHeight: scaleSize(CreatePostFontSizes.userName * 1.33),
    color: CreatePostColors.textPrimary,
  },
  subtitle: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(CreatePostFontSizes.subtitle),
    lineHeight: scaleSize(CreatePostFontSizes.subtitle * 1.43),
    color: CreatePostColors.textSecondary,
  },
  textInput: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(CreatePostFontSizes.placeholder),
    lineHeight: scaleSize(CreatePostFontSizes.placeholder * 1.5),
    color: CreatePostColors.textPrimary,
    paddingHorizontal: scaleSize(CreatePostSpacing.contentPaddingHorizontal),
    paddingTop: scaleSize(32),
    paddingBottom: scaleSize(24),
    minHeight: scaleSize(200),
    textAlignVertical: 'top',
  },
  characterCounter: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(12),
    color: CreatePostColors.textSecondary,
    textAlign: 'right',
    paddingHorizontal: scaleSize(CreatePostSpacing.contentPaddingHorizontal),
    marginTop: scaleSize(8),
  },
  characterCounterError: {
    color: '#FF5256',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: scaleSize(CreatePostSpacing.contentPaddingHorizontal),
    marginTop: scaleSize(16),
    gap: scaleSize(8),
  },
  imagePreviewContainer: {
    width: scaleSize(100),
    height: scaleSize(100),
    borderRadius: scaleSize(8),
    overflow: 'hidden',
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  removeImageButton: {
    position: 'absolute',
    top: scaleSize(4),
    right: scaleSize(4),
    width: scaleSize(24),
    height: scaleSize(24),
    borderRadius: scaleSize(12),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: '#FFFFFF',
    fontSize: scaleSize(16),
    fontWeight: '600',
  },
  imageCount: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(12),
    color: CreatePostColors.textSecondary,
    paddingHorizontal: scaleSize(CreatePostSpacing.contentPaddingHorizontal),
    marginTop: scaleSize(8),
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
    paddingHorizontal: scaleSize(CreatePostSpacing.contentPaddingHorizontal),
    paddingVertical: scaleSize(12),
  },
  uploadingText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    color: CreatePostColors.textSecondary,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(CreatePostSpacing.toolbarGap),
    paddingHorizontal: scaleSize(CreatePostSpacing.toolbarPaddingHorizontal),
    paddingTop: scaleSize(CreatePostSpacing.toolbarPaddingVertical),
    paddingBottom: scaleSize(CreatePostSpacing.toolbarPaddingBottom),
    backgroundColor: CreatePostColors.background,
    shadowColor: CreatePostColors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
  iconButton: {
    padding: scaleSize(CreatePostSpacing.iconPadding),
    borderRadius: scaleSize(CreatePostBorderRadius.iconButton),
    backgroundColor: CreatePostColors.neutralN01,
  },
  postButton: {
    flex: 1,
    borderRadius: scaleSize(CreatePostBorderRadius.button),
    overflow: 'hidden',
  },
  postButtonDisabled: {
    opacity: 0.6,
  },
  postButtonGradient: {
    paddingVertical: scaleSize(CreatePostSpacing.buttonPaddingVertical),
    paddingHorizontal: scaleSize(CreatePostSpacing.buttonPaddingHorizontal),
    alignItems: 'center',
    justifyContent: 'center',
  },
  postButtonText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: scaleSize(CreatePostFontSizes.button),
    lineHeight: scaleSize(CreatePostFontSizes.button * 1.25),
    color: CreatePostColors.buttonText,
  },
});

