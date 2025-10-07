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
import { CreatePostProps, CreatePostState } from '@/types/create-post';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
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
  constructor(props: CreatePostProps) {
    super(props);
    this.state = {
      content: '',
      images: [],
      isLoading: false,
    };
  }

  handleBack = () => {
    router.back();
  };

  handlePost = () => {
    const { content } = this.state;
    console.log('[CreatePost] Posting:', content);
    // TODO: Call API to create post
    router.back();
  };

  handleAddImage = () => {
    console.log('[CreatePost] Add image');
    // TODO: Open image picker
  };

  handleAddEmoji = () => {
    console.log('[CreatePost] Add emoji');
    // TODO: Open emoji picker
  };

  render() {
    const { content } = this.state;
    const { userName = CreatePostText.userName, userAvatar } = this.props;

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
              {userAvatar ? (
                <Image source={{ uri: userAvatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder} />
              )}
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.subtitle}>{CreatePostText.subtitle}</Text>
            </View>
          </View>

          {/* Text Input */}
          <TextInput
            style={styles.textInput}
            placeholder={CreatePostText.placeholder}
            placeholderTextColor={CreatePostColors.textPlaceholder}
            multiline
            value={content}
            onChangeText={(text) => this.setState({ content: text })}
            autoFocus
          />
        </ScrollView>

        {/* Bottom Toolbar */}
        <View style={styles.toolbar}>
          {/* Camera Icon */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={this.handleAddImage}
            activeOpacity={0.7}>
            <CameraIcon size={scaleSize(CreatePostDimensions.iconSize)} />
          </TouchableOpacity>

          {/* Emoji Icon */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={this.handleAddEmoji}
            activeOpacity={0.7}>
            <EmojiIcon size={scaleSize(CreatePostDimensions.iconSize)} />
          </TouchableOpacity>

          {/* Post Button */}
          <TouchableOpacity
            style={styles.postButton}
            onPress={this.handlePost}
            activeOpacity={0.8}>
            <LinearGradient
              colors={CreatePostColors.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.postButtonGradient}>
              <Text style={styles.postButtonText}>{CreatePostText.buttonText}</Text>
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
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: CreatePostColors.neutralN01,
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
    paddingTop: scaleSize(24),
    paddingBottom: scaleSize(24),
    minHeight: scaleSize(200),
    textAlignVertical: 'top',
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

