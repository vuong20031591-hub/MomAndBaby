/**
 * CreatePostScreen Component
 * Màn hình tạo bài viết mới
 */

import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { scaleSize } from '@/constants/signup';

const CreatePostColors = {
  primary: '#FF5256',
  primaryLight: '#FF9799',
  neutral: '#576375',
  neutralLight: '#F7F7F7',
  white: '#FFFFFF',
  black: '#0D0D0D',
  gradient: ['#FF9799', '#FF5256'],
  shadow: 'rgba(112, 144, 176, 0.1)',
};

interface CreatePostScreenState {
  content: string;
}

export class CreatePostScreen extends Component<{}, CreatePostScreenState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      content: '',
    };
  }

  handleBack = () => {
    router.back();
  };

  handleContentChange = (text: string) => {
    this.setState({ content: text });
  };

  handleCamera = () => {
    // TODO: Implement camera/gallery picker
    console.log('Camera pressed');
  };

  handleEmoji = () => {
    // TODO: Implement emoji picker
    console.log('Emoji pressed');
  };

  handlePost = () => {
    // TODO: Implement post creation
    console.log('Post pressed');
  };

  render() {
    const { content } = this.state;

    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Gradient Background */}
        <LinearGradient
          colors={['rgba(255, 217, 204, 1)', 'rgba(255, 255, 255, 1)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradientBackground}
        />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={this.handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={scaleSize(24)} color={CreatePostColors.black} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Thêm bài viết</Text>

          <View style={styles.headerPlaceholder} />
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* User Info */}
          <View style={styles.userInfo}>
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?img=5' }}
              style={styles.avatar}
            />
            <View style={styles.userTextContainer}>
              <Text style={styles.userName}>Nguyễn Văn A</Text>
              <Text style={styles.userSubtitle}>Chia sẻ hoặc đặt câu hỏi</Text>
            </View>
          </View>

          {/* Text Input */}
          <TextInput
            style={styles.textInput}
            placeholder="Viết chia sẻ hoặc đặt câu hỏi...."
            placeholderTextColor={CreatePostColors.neutral}
            multiline
            value={content}
            onChangeText={this.handleContentChange}
            textAlignVertical="top"
          />
        </ScrollView>

        {/* Bottom Actions Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity onPress={this.handleCamera} style={styles.actionButton}>
            <Ionicons name="camera-outline" size={scaleSize(24)} color={CreatePostColors.neutral} />
          </TouchableOpacity>

          <TouchableOpacity onPress={this.handleEmoji} style={styles.actionButton}>
            <Ionicons name="happy-outline" size={scaleSize(24)} color={CreatePostColors.neutral} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={this.handlePost}
            style={styles.postButtonContainer}
            disabled={!content.trim()}>
            <LinearGradient
              colors={CreatePostColors.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.postButton, !content.trim() && styles.postButtonDisabled]}>
              <Text style={styles.postButtonText}>Đăng</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }
}

const STATUSBAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CreatePostColors.white,
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(59) + STATUSBAR_HEIGHT,
    paddingBottom: scaleSize(16),
  },
  backButton: {
    padding: scaleSize(8),
    backgroundColor: CreatePostColors.neutralLight,
    borderRadius: scaleSize(100),
  },
  headerTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(20),
    lineHeight: scaleSize(24),
    color: CreatePostColors.black,
  },
  headerPlaceholder: {
    width: scaleSize(40),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(16),
    paddingBottom: scaleSize(24),
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(12),
    marginBottom: scaleSize(16),
  },
  avatar: {
    width: scaleSize(48),
    height: scaleSize(48),
    borderRadius: scaleSize(60),
  },
  userTextContainer: {
    gap: scaleSize(4),
  },
  userName: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(18),
    lineHeight: scaleSize(24),
    color: CreatePostColors.black,
  },
  userSubtitle: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: CreatePostColors.neutral,
  },
  textInput: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(24),
    color: CreatePostColors.black,
    minHeight: scaleSize(200),
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(16),
    paddingHorizontal: scaleSize(16),
    paddingTop: scaleSize(16),
    paddingBottom: scaleSize(34),
    backgroundColor: CreatePostColors.white,
    shadowColor: CreatePostColors.shadow,
    shadowOffset: { width: 0, height: scaleSize(-4) },
    shadowOpacity: 1,
    shadowRadius: scaleSize(8),
    elevation: 8,
  },
  actionButton: {
    padding: scaleSize(10),
    backgroundColor: CreatePostColors.neutralLight,
    borderRadius: scaleSize(100),
  },
  postButtonContainer: {
    flex: 1,
  },
  postButton: {
    paddingVertical: scaleSize(12),
    paddingHorizontal: scaleSize(32),
    borderRadius: scaleSize(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  postButtonDisabled: {
    opacity: 0.5,
  },
  postButtonText: {
    fontFamily: 'Inter',
    fontWeight: '600',
    fontSize: scaleSize(16),
    lineHeight: scaleSize(20),
    color: CreatePostColors.white,
  },
});

