/**
 * Article Detail Screen Component
 * Displays full article content with interactions
 */

import {
    ArticleDetailBorderRadius,
    ArticleDetailColors,
    ArticleDetailDimensions,
    ArticleDetailFontSizes,
    ArticleDetailSpacing,
    ArticleDetailText,
    scaleSize,
} from '@/constants/article-detail';
import { getArticleDetailById } from '@/data/articleDetails';
import { ArticleDetailState } from '@/types/article-detail';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    Animated,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

/**
 * Back Button Component
 */
const BackButton: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <TouchableOpacity style={styles.headerButton} onPress={onPress} activeOpacity={0.7}>
    <Ionicons name="arrow-back" size={24} color={ArticleDetailColors.textPrimary} />
  </TouchableOpacity>
);

/**
 * Category Tag Component
 */
const CategoryTag: React.FC<{ categoryTitle: string }> = ({ categoryTitle }) => (
  <View style={styles.categoryTag}>
    <View style={styles.categoryIcon} />
    <Text style={styles.categoryText}>
      {ArticleDetailText.categoryPrefix}
      {categoryTitle}
    </Text>
  </View>
);

/**
 * Tag Pill Component
 */
const TagPill: React.FC<{ tag: string }> = ({ tag }) => (
  <View style={styles.tagPill}>
    <Text style={styles.tagText}>{tag}</Text>
  </View>
);

/**
 * Article Detail Screen Component
 */
interface ArticleDetailScreenProps {
  articleId: string;
}

export class ArticleDetailScreen extends Component<
  ArticleDetailScreenProps,
  ArticleDetailState
> {
  constructor(props: ArticleDetailScreenProps) {
    super(props);
    const article = getArticleDetailById(props.articleId);
    this.state = {
      article,
      isLiked: article?.isLiked || false,
      likes: article?.likes || 0,
      // Animation values
      contentOpacity: new Animated.Value(0),
      contentTranslateY: new Animated.Value(20),
    };
  }

  componentDidMount() {
    // Trigger animation
    Animated.parallel([
      Animated.timing(this.state.contentOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(this.state.contentTranslateY, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }

  handleBack = () => {
    router.back();
  };

  handleLike = () => {
    const { isLiked, likes } = this.state;
    this.setState({
      isLiked: !isLiked,
      likes: isLiked ? likes - 1 : likes + 1,
    });
  };

  handleComment = () => {
    console.log('Comment pressed');
    // TODO: Scroll to comment section or open comment modal
  };

  handleShare = () => {
    console.log('Share pressed');
    // TODO: Open share modal
  };

  renderContent = () => {
    const { article } = this.state;
    if (!article) return null;

    return article.contents.map((content, index) => {
      switch (content.type) {
        case 'heading':
          return (
            <Text
              key={index}
              style={[
                styles.heading,
                content.level === 1 ? styles.heading1 : styles.heading2,
              ]}>
              {content.content}
            </Text>
          );
        case 'paragraph':
          return (
            <Text key={index} style={styles.paragraph}>
              {content.content}
            </Text>
          );
        case 'image':
          return (
            <Image
              key={index}
              source={{ uri: content.content }}
              style={styles.contentImage}
              resizeMode="cover"
            />
          );
        default:
          return null;
      }
    });
  };

  render() {
    const { article, isLiked, likes, contentOpacity, contentTranslateY } = this.state;

    if (!article) {
      return (
        <View style={styles.container}>
          <Text>Bài viết không tồn tại</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header with Gradient */}
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={[ArticleDetailColors.gradientStart, ArticleDetailColors.gradientEnd]}
            style={styles.gradient}
          />
          <View style={styles.headerBar}>
            <BackButton onPress={this.handleBack} />
          </View>
        </View>

        {/* Content */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <Animated.View
            style={{
              opacity: contentOpacity,
              transform: [{ translateY: contentTranslateY }],
            }}>
            {/* Title */}
            <Text style={styles.title}>{article.title}</Text>

            {/* Category Tag */}
            <CategoryTag categoryTitle={article.categoryTitle} />

            {/* Article Content */}
            <View style={styles.contentContainer}>{this.renderContent()}</View>

            {/* Tags */}
            {article.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {article.tags.map((tag, index) => (
                  <TagPill key={index} tag={tag} />
                ))}
              </View>
            )}

            {/* References */}
            {article.references.length > 0 && (
              <View style={styles.referencesContainer}>
                <Text style={styles.referenceTitle}>{ArticleDetailText.referenceTitle}</Text>
                {article.references.map((ref, index) => (
                  <Text key={index} style={styles.referenceLink}>
                    {ref}
                  </Text>
                ))}
              </View>
            )}

            {/* Interaction Stats */}
            <View style={styles.statsContainer}>
              <Text style={styles.statsText}>{likes} lượt tương tác</Text>
              <Text style={styles.statsText}>{article.comments} bình luận</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Interaction Buttons */}
            <View style={styles.interactionBar}>
              <TouchableOpacity
                style={[styles.interactionButton, styles.interactionButtonFill]}
                onPress={this.handleLike}
                activeOpacity={0.7}>
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isLiked ? ArticleDetailColors.primary : ArticleDetailColors.textPrimary}
                />
                <Text
                  style={[
                    styles.interactionButtonText,
                    isLiked && styles.interactionButtonTextActive,
                  ]}>
                  {ArticleDetailText.likeButton}
                </Text>
              </TouchableOpacity>

              <View style={styles.verticalDivider} />

              <TouchableOpacity
                style={styles.interactionButton}
                onPress={this.handleComment}
                activeOpacity={0.7}>
                <Ionicons name="chatbubble-outline" size={20} color={ArticleDetailColors.textPrimary} />
                <Text style={styles.interactionButtonText}>{ArticleDetailText.commentButton}</Text>
              </TouchableOpacity>

              <View style={styles.verticalDivider} />

              <TouchableOpacity
                style={styles.interactionButton}
                onPress={this.handleShare}
                activeOpacity={0.7}>
                <Ionicons name="share-social-outline" size={20} color={ArticleDetailColors.textPrimary} />
                <Text style={styles.interactionButtonText}>{ArticleDetailText.shareButton}</Text>
              </TouchableOpacity>
            </View>

            {/* Empty Comment State */}
            <View style={styles.emptyCommentContainer}>
              <Ionicons
                name="chatbubbles"
                size={scaleSize(ArticleDetailDimensions.emptyIconSize)}
                color={ArticleDetailColors.textSecondary}
                style={{ opacity: 0.5 }}
              />
              <Text style={styles.emptyCommentText}>{ArticleDetailText.emptyComment}</Text>
            </View>
          </Animated.View>
        </ScrollView>

        {/* Comment Input */}
        <View style={styles.commentInputContainer}>
          <View style={styles.avatar} />
          <View style={styles.commentInput}>
            <Text style={styles.commentPlaceholder}>{ArticleDetailText.commentPlaceholder}</Text>
            <Ionicons name="happy-outline" size={24} color={ArticleDetailColors.textSecondary} />
          </View>
        </View>
      </View>
    );
  }
}

/**
 * Styles
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ArticleDetailColors.background,
  },
  headerContainer: {
    height: scaleSize(ArticleDetailDimensions.gradientHeight),
    position: 'relative',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerBar: {
    position: 'absolute',
    top: scaleSize(ArticleDetailSpacing.headerPaddingTop),
    left: scaleSize(ArticleDetailSpacing.headerPaddingHorizontal),
    right: scaleSize(ArticleDetailSpacing.headerPaddingHorizontal),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButton: {
    width: scaleSize(ArticleDetailDimensions.headerButtonSize),
    height: scaleSize(ArticleDetailDimensions.headerButtonSize),
    borderRadius: scaleSize(ArticleDetailBorderRadius.headerButton),
    backgroundColor: ArticleDetailColors.headerBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  title: {
    fontSize: scaleSize(ArticleDetailFontSizes.title),
    fontWeight: '600',
    color: ArticleDetailColors.textPrimary,
    lineHeight: scaleSize(32),
    paddingHorizontal: scaleSize(ArticleDetailSpacing.contentHorizontal),
    marginTop: scaleSize(27),
    marginBottom: scaleSize(12),
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(12),
    paddingHorizontal: scaleSize(16),
    marginBottom: scaleSize(47),
  },
  categoryIcon: {
    width: scaleSize(ArticleDetailDimensions.categoryIconSize),
    height: scaleSize(ArticleDetailDimensions.categoryIconSize),
    borderRadius: scaleSize(ArticleDetailDimensions.categoryIconSize / 2),
    backgroundColor: ArticleDetailColors.categoryIconBg,
  },
  categoryText: {
    fontSize: scaleSize(ArticleDetailFontSizes.category),
    fontWeight: '400',
    color: ArticleDetailColors.textPrimary,
    lineHeight: scaleSize(20),
  },
  contentContainer: {
    paddingHorizontal: scaleSize(ArticleDetailSpacing.contentHorizontal),
    gap: scaleSize(ArticleDetailSpacing.paragraphGap),
  },
  heading: {
    fontWeight: '700',
    color: ArticleDetailColors.textPrimary,
    marginTop: scaleSize(24),
    marginBottom: scaleSize(10),
  },
  heading1: {
    fontSize: scaleSize(ArticleDetailFontSizes.heading1),
    lineHeight: scaleSize(24),
  },
  heading2: {
    fontSize: scaleSize(ArticleDetailFontSizes.heading2),
    lineHeight: scaleSize(24),
  },
  paragraph: {
    fontSize: scaleSize(ArticleDetailFontSizes.paragraph),
    fontWeight: '400',
    color: ArticleDetailColors.textPrimary,
    lineHeight: scaleSize(24),
    marginBottom: scaleSize(16),
  },
  contentImage: {
    width: '100%',
    height: scaleSize(ArticleDetailDimensions.imageHeight),
    marginVertical: scaleSize(16),
    marginLeft: scaleSize(-ArticleDetailSpacing.contentHorizontal),
    marginRight: scaleSize(-ArticleDetailSpacing.contentHorizontal),
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scaleSize(ArticleDetailSpacing.tagGap),
    paddingHorizontal: scaleSize(16),
    marginTop: scaleSize(32),
  },
  tagPill: {
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(8),
    borderRadius: scaleSize(ArticleDetailBorderRadius.tag),
    borderWidth: 1,
    borderColor: ArticleDetailColors.tagBorder,
  },
  tagText: {
    fontSize: scaleSize(ArticleDetailFontSizes.tag),
    fontWeight: '500',
    color: ArticleDetailColors.textPrimary,
    lineHeight: scaleSize(16),
  },
  referencesContainer: {
    paddingHorizontal: scaleSize(16),
    marginTop: scaleSize(32),
    gap: scaleSize(ArticleDetailSpacing.referenceGap),
  },
  referenceTitle: {
    fontSize: scaleSize(ArticleDetailFontSizes.reference),
    fontWeight: '700',
    color: ArticleDetailColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  referenceLink: {
    fontSize: scaleSize(ArticleDetailFontSizes.reference),
    fontWeight: '400',
    color: ArticleDetailColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(8),
    marginTop: scaleSize(32),
  },
  statsText: {
    fontSize: scaleSize(ArticleDetailFontSizes.interaction),
    fontWeight: '400',
    color: ArticleDetailColors.textSecondary,
    lineHeight: scaleSize(24),
  },
  divider: {
    height: 1.5,
    backgroundColor: ArticleDetailColors.divider,
  },
  interactionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(8),
    gap: scaleSize(18),
  },
  interactionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scaleSize(8),
    flex: 1,
    paddingVertical: scaleSize(4),
  },
  interactionButtonFill: {
    // For like button
  },
  interactionButtonText: {
    fontSize: scaleSize(ArticleDetailFontSizes.button),
    fontWeight: '400',
    color: ArticleDetailColors.textSecondary,
    lineHeight: scaleSize(20),
  },
  interactionButtonTextActive: {
    fontWeight: '700',
    color: ArticleDetailColors.primary,
  },
  verticalDivider: {
    width: 1.5,
    height: scaleSize(28),
    backgroundColor: ArticleDetailColors.divider,
  },
  emptyCommentContainer: {
    alignItems: 'center',
    paddingVertical: scaleSize(40),
    gap: scaleSize(8),
  },
  emptyCommentText: {
    fontSize: scaleSize(ArticleDetailFontSizes.category),
    fontWeight: '400',
    color: ArticleDetailColors.textSecondary,
    lineHeight: scaleSize(20),
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
    paddingHorizontal: scaleSize(16),
    paddingVertical: scaleSize(8),
    paddingBottom: scaleSize(34),
    backgroundColor: ArticleDetailColors.background,
    shadowColor: '#7090B0',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  avatar: {
    width: scaleSize(ArticleDetailDimensions.avatarSize),
    height: scaleSize(ArticleDetailDimensions.avatarSize),
    borderRadius: scaleSize(ArticleDetailDimensions.avatarSize / 2),
    backgroundColor: ArticleDetailColors.categoryIconBg,
  },
  commentInput: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scaleSize(8),
    paddingVertical: scaleSize(8),
    backgroundColor: ArticleDetailColors.commentBg,
    borderRadius: scaleSize(ArticleDetailBorderRadius.commentInput),
  },
  commentPlaceholder: {
    fontSize: scaleSize(ArticleDetailFontSizes.interaction),
    fontWeight: '400',
    color: ArticleDetailColors.textSecondary,
    lineHeight: scaleSize(24),
  },
});

