/**
 * Category Detail Screen Component
 * Displays category header image and list of articles
 */

import {
  CategoryDetailBorderRadius,
  CategoryDetailColors,
  CategoryDetailDimensions,
  CategoryDetailFontSizes,
  CategoryDetailSpacing,
  CategoryDetailText,
  scaleSize,
} from '@/constants/category-detail';
import { CATEGORIES } from '@/constants/handbook';
import { getArticlesByCategoryId } from '@/data/categoryArticles';
import { CategoryDetailState } from '@/types/category-detail';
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
    <Ionicons name="arrow-back" size={24} color={CategoryDetailColors.textPrimary} />
  </TouchableOpacity>
);

/**
 * Article Card Component
 */
const ArticleCard: React.FC<{
  title: string;
  description: string;
  thumbnail: string;
  onPress: () => void;
}> = ({ title, description, thumbnail, onPress }) => (
  <TouchableOpacity style={styles.articleCard} onPress={onPress} activeOpacity={0.7}>
    <Image source={{ uri: thumbnail }} style={styles.thumbnail} resizeMode="cover" />
    <View style={styles.articleContent}>
      <Text style={styles.articleTitle} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.articleDescription} numberOfLines={2}>
        {description}
      </Text>
    </View>
  </TouchableOpacity>
);

/**
 * Category Detail Screen Component
 */
interface CategoryDetailScreenProps {
  categoryId: string;
}

export class CategoryDetailScreen extends Component<
  CategoryDetailScreenProps,
  CategoryDetailState
> {
  constructor(props: CategoryDetailScreenProps) {
    super(props);
    this.state = {
      articles: getArticlesByCategoryId(props.categoryId),
      // Animation values
      headerOpacity: new Animated.Value(0),
      contentOpacity: new Animated.Value(0),
      contentTranslateY: new Animated.Value(30),
    };
  }

  componentDidMount() {
    // Trigger animations
    Animated.stagger(100, [
      // Header animation
      Animated.timing(this.state.headerOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      // Content animation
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
      ]),
    ]).start();
  }

  handleBack = () => {
    router.back();
  };

  handleArticlePress = (articleId: string) => {
    console.log('Article pressed:', articleId);
    // TODO: Navigate to article detail
  };

  render() {
    const { categoryId } = this.props;
    const { articles, headerOpacity, contentOpacity, contentTranslateY } = this.state;

    // Find category
    const category = CATEGORIES.find((cat) => cat.id === categoryId);
    if (!category) {
      return null;
    }

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header Image with Gradients */}
        <Animated.View style={[styles.headerContainer, { opacity: headerOpacity }]}>
          {/* Background Image */}
          <Image source={category.image} style={styles.headerImage} resizeMode="cover" />

          {/* Top Gradient */}
          <LinearGradient
            colors={[CategoryDetailColors.gradientStart, CategoryDetailColors.gradientEnd]}
            style={styles.gradientTop}
          />

          {/* Bottom Gradient */}
          <LinearGradient
            colors={[
              CategoryDetailColors.gradientBottomStart,
              CategoryDetailColors.gradientBottomEnd,
            ]}
            style={styles.gradientBottom}
          />

          {/* Header Bar */}
          <View style={styles.headerBar}>
            <BackButton onPress={this.handleBack} />
          </View>

          {/* Title */}
          <Text style={styles.title}>{category.description}</Text>
        </Animated.View>

        {/* Articles List */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <Animated.View
            style={{
              opacity: contentOpacity,
              transform: [{ translateY: contentTranslateY }],
            }}>
            <View style={styles.articlesList}>
              {articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  title={article.title}
                  description={article.description}
                  thumbnail={article.thumbnail}
                  onPress={() => this.handleArticlePress(article.id)}
                />
              ))}
            </View>

            {/* Empty State */}
            {articles.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Chưa có bài viết nào</Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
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
    backgroundColor: CategoryDetailColors.background,
  },
  headerContainer: {
    height: scaleSize(CategoryDetailDimensions.headerHeight),
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(CategoryDetailDimensions.gradientTopHeight),
  },
  gradientBottom: {
    position: 'absolute',
    top: scaleSize(CategoryDetailDimensions.gradientBottomTop),
    left: 0,
    right: 0,
    height: scaleSize(CategoryDetailDimensions.gradientBottomHeight),
  },
  headerBar: {
    position: 'absolute',
    top: scaleSize(CategoryDetailSpacing.headerPaddingTop),
    left: scaleSize(CategoryDetailSpacing.headerPaddingHorizontal),
    right: scaleSize(CategoryDetailSpacing.headerPaddingHorizontal),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButton: {
    width: scaleSize(CategoryDetailDimensions.headerButtonSize),
    height: scaleSize(CategoryDetailDimensions.headerButtonSize),
    borderRadius: scaleSize(CategoryDetailBorderRadius.headerButton),
    backgroundColor: CategoryDetailColors.headerBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    position: 'absolute',
    top: scaleSize(CategoryDetailSpacing.titleTop),
    left: scaleSize(CategoryDetailSpacing.titleHorizontal),
    right: scaleSize(CategoryDetailSpacing.titleHorizontal),
    fontSize: scaleSize(CategoryDetailFontSizes.title),
    fontWeight: '700',
    color: CategoryDetailColors.textPrimary,
    lineHeight: scaleSize(24),
  },
  scrollView: {
    flex: 1,
  },
  articlesList: {
    paddingHorizontal: scaleSize(CategoryDetailSpacing.contentHorizontal),
    paddingTop: scaleSize(CategoryDetailSpacing.contentTop - CategoryDetailDimensions.headerHeight),
    gap: scaleSize(CategoryDetailSpacing.articleGap),
  },
  articleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(16),
    marginBottom: scaleSize(CategoryDetailSpacing.articleGap),
  },
  thumbnail: {
    width: scaleSize(CategoryDetailDimensions.thumbnailSize),
    height: scaleSize(CategoryDetailDimensions.thumbnailSize),
    borderRadius: scaleSize(CategoryDetailBorderRadius.thumbnail),
  },
  articleContent: {
    flex: 1,
    gap: scaleSize(4),
  },
  articleTitle: {
    fontSize: scaleSize(CategoryDetailFontSizes.articleTitle),
    fontWeight: '700',
    color: CategoryDetailColors.textPrimary,
    lineHeight: scaleSize(20),
  },
  articleDescription: {
    fontSize: scaleSize(CategoryDetailFontSizes.articleDescription),
    fontWeight: '400',
    color: CategoryDetailColors.textSecondary,
    lineHeight: scaleSize(20),
  },
  emptyState: {
    paddingVertical: scaleSize(40),
    alignItems: 'center',
  },
  emptyText: {
    fontSize: scaleSize(16),
    color: CategoryDetailColors.textSecondary,
  },
});

