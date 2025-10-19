/**
 * HandbookSearchScreen Component
 * Màn hình tìm kiếm cẩm nang
 */

import { BackButton } from '@/components/common';
import { CATEGORIES } from '@/constants/handbook';
import {
  HandbookSearchBorderRadius,
  HandbookSearchColors,
  HandbookSearchDimensions,
  HandbookSearchFontSizes,
  HandbookSearchSpacing,
  HandbookSearchText,
  scaleSize
} from '@/constants/handbook-search';
import handbookService, { HandbookArticle as APIArticle } from '@/services/handbook.service';
import { getImageUrl } from '@/utils/image-url';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Search Icon
const SearchIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11.5 21a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19ZM22 22l-2-2"
      stroke={HandbookSearchColors.neutralMain}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * Category Tag Component
 */
const CategoryTag: React.FC<{
  title: string;
  image: any;
  onPress: () => void;
  isSelected: boolean;
}> = ({ title, image, onPress, isSelected }) => (
  <TouchableOpacity
    style={[styles.categoryTag, isSelected && styles.categoryTagSelected]}
    onPress={onPress}
    activeOpacity={0.7}>
    <Image source={image} style={styles.tagIcon} resizeMode="cover" />
    <Text style={styles.tagText}>{title}</Text>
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
    <Image source={{ uri: getImageUrl(thumbnail) || thumbnail }} style={styles.thumbnail} />
    <View style={styles.articleContent}>
      <Text style={styles.articleTitle} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.articleDescription} numberOfLines={3}>
        {description}
      </Text>
    </View>
  </TouchableOpacity>
);

/**
 * State Interface
 */
interface SearchState {
  searchQuery: string;
  articles: APIArticle[];
  loading: boolean;
  error: string | null;
  // Animation values
  categoryOpacity: Animated.Value;
  categoryTranslateY: Animated.Value;
  articlesOpacity: Animated.Value;
  articlesTranslateY: Animated.Value;
}

/**
 * HandbookSearchScreen Component
 */
export class HandbookSearchScreen extends Component<{}, SearchState> {
  constructor(props: {}) {
    super(props);
    this.state = {
      searchQuery: '',
      articles: [],
      loading: false,
      error: null,
      // Animation values
      categoryOpacity: new Animated.Value(0),
      categoryTranslateY: new Animated.Value(30),
      articlesOpacity: new Animated.Value(0),
      articlesTranslateY: new Animated.Value(30),
    };
  }

  async componentDidMount() {
    // Load featured articles
    await this.loadFeaturedArticles();

    // Trigger animations
    Animated.stagger(150, [
      // Category tags animation
      Animated.parallel([
        Animated.timing(this.state.categoryOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(this.state.categoryTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      // Articles animation
      Animated.parallel([
        Animated.timing(this.state.articlesOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(this.state.articlesTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }

  // Load featured articles (top by views)
  loadFeaturedArticles = async () => {
    try {
      this.setState({ loading: true, error: null });
      const response = await handbookService.getAllArticles({
        page: 1,
        limit: 10,
      });
      this.setState({ articles: response.articles, loading: false });
    } catch (error: any) {
      console.error('[HandbookSearch] Load featured error:', error);
      this.setState({ error: error.message, loading: false });
    }
  };

  handleBack = () => {
    router.back();
  };

  handleSearch = async () => {
    const { searchQuery } = this.state;
    console.log('[HandbookSearch] Searching:', searchQuery);

    // If no search query, load featured articles
    if (!searchQuery.trim()) {
      await this.loadFeaturedArticles();
      return;
    }

    try {
      this.setState({ loading: true, error: null });
      const response = await handbookService.searchArticles(searchQuery);
      this.setState({ articles: response.articles, loading: false });
    } catch (error: any) {
      console.error('[HandbookSearch] Search error:', error);
      this.setState({ error: error.message, loading: false });
    }
  };

  handleCategoryPress = (categoryId: string) => {
    // Navigate to category detail page
    router.push(`/handbook-category/${categoryId}` as any);
  };

  handleArticlePress = (articleId: string) => {
    router.push(`/handbook-article/${articleId}` as any);
  };

  render() {
    const {
      searchQuery,
      articles,
      loading,
      error,
      categoryOpacity,
      categoryTranslateY,
      articlesOpacity,
      articlesTranslateY,
    } = this.state;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={this.handleBack} />

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <SearchIcon size={scaleSize(HandbookSearchDimensions.iconSize)} />
            <TextInput
              style={styles.searchInput}
              placeholder={HandbookSearchText.searchPlaceholder}
              placeholderTextColor={HandbookSearchColors.textSecondary}
              value={searchQuery}
              onChangeText={(text) => this.setState({ searchQuery: text })}
              onSubmitEditing={this.handleSearch}
              returnKeyType="search"
              autoFocus
            />
          </View>

          {/* Search Button */}
          <TouchableOpacity
            style={styles.searchButton}
            onPress={this.handleSearch}
            activeOpacity={0.7}>
            <Text style={styles.searchButtonText}>{HandbookSearchText.searchButton}</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Category Tags with Animation */}
          <Animated.View
            style={[
              styles.categoryContainer,
              {
                opacity: categoryOpacity,
                transform: [{ translateY: categoryTranslateY }],
              },
            ]}>
            {/* All Category Tags */}
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((category) => (
                <CategoryTag
                  key={category.id}
                  title={category.title}
                  image={category.image}
                  onPress={() => this.handleCategoryPress(category.id)}
                  isSelected={false}
                />
              ))}
            </View>
          </Animated.View>

          {/* Articles with Animation */}
          <Animated.View
            style={{
              opacity: articlesOpacity,
              transform: [{ translateY: articlesTranslateY }],
            }}>
            {/* Section Title */}
            <Text style={styles.sectionTitle}>{HandbookSearchText.sectionTitle}</Text>

            {/* Loading State */}
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={HandbookSearchColors.primary} />
                <Text style={styles.loadingText}>Đang tìm kiếm...</Text>
              </View>
            )}

            {/* Error State */}
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Articles List */}
            {!loading && !error && (
              <View style={styles.articlesList}>
                {articles.map((article) => (
                  <ArticleCard
                    key={article._id}
                    title={article.title}
                    description={article.description}
                    thumbnail={article.thumbnail}
                    onPress={() => this.handleArticlePress(article.articleId)}
                  />
                ))}
              </View>
            )}

            {/* Empty State */}
            {!loading && !error && articles.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Không tìm thấy bài viết nào</Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HandbookSearchColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(HandbookSearchSpacing.headerGap),
    paddingTop: scaleSize(HandbookSearchSpacing.headerPaddingTop),
    paddingHorizontal: scaleSize(HandbookSearchSpacing.headerPaddingHorizontal),
    paddingBottom: scaleSize(16),
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(8),
    backgroundColor: HandbookSearchColors.neutralN01,
    borderRadius: scaleSize(HandbookSearchBorderRadius.searchBar),
    paddingVertical: scaleSize(6),
    paddingHorizontal: scaleSize(12),
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    color: HandbookSearchColors.textPrimary,
    paddingVertical: 0,
  },
  searchButton: {
    paddingLeft: scaleSize(8),
  },
  searchButtonText: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(HandbookSearchFontSizes.searchButton),
    lineHeight: scaleSize(HandbookSearchFontSizes.searchButton * 1.5),
    color: HandbookSearchColors.primary,
  },
  scrollView: {
    flex: 1,
  },
  categoryContainer: {
    paddingHorizontal: scaleSize(HandbookSearchSpacing.categoryPaddingHorizontal),
    marginTop: scaleSize(16),
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scaleSize(HandbookSearchSpacing.categoryGap),
  },
  categoryTag: {
    alignItems: 'center',
    gap: scaleSize(8),
    width: (scaleSize(360) - scaleSize(16) * 3) / 4, // (container width - 3 gaps) / 4 items
  },
  categoryTagSelected: {
    opacity: 0.6,
  },
  tagIcon: {
    width: scaleSize(HandbookSearchDimensions.tagIconSize),
    height: scaleSize(HandbookSearchDimensions.tagIconSize),
    borderRadius: scaleSize(HandbookSearchBorderRadius.tag),
  },
  tagText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(HandbookSearchFontSizes.tagText),
    lineHeight: scaleSize(HandbookSearchFontSizes.tagText * 1.43),
    color: HandbookSearchColors.textPrimary,
    textAlign: 'center',
  },
  sectionTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(HandbookSearchFontSizes.sectionTitle),
    lineHeight: scaleSize(HandbookSearchFontSizes.sectionTitle * 1.5),
    color: HandbookSearchColors.textPrimary,
    paddingHorizontal: scaleSize(HandbookSearchSpacing.articlePaddingHorizontal),
    marginTop: scaleSize(32),
    marginBottom: scaleSize(16),
  },
  articlesList: {
    gap: scaleSize(HandbookSearchSpacing.articleGap),
    paddingHorizontal: scaleSize(HandbookSearchSpacing.articlePaddingHorizontal),
    paddingBottom: scaleSize(32),
  },
  articleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleSize(16),
  },
  thumbnail: {
    width: scaleSize(HandbookSearchDimensions.thumbnailSize),
    height: scaleSize(HandbookSearchDimensions.thumbnailSize),
    borderRadius: scaleSize(HandbookSearchBorderRadius.thumbnail),
    backgroundColor: HandbookSearchColors.neutralN01,
  },
  articleContent: {
    flex: 1,
    gap: scaleSize(4),
  },
  articleTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    fontSize: scaleSize(HandbookSearchFontSizes.articleTitle),
    lineHeight: scaleSize(HandbookSearchFontSizes.articleTitle * 1.43),
    color: HandbookSearchColors.textPrimary,
  },
  articleDescription: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(HandbookSearchFontSizes.articleDescription),
    lineHeight: scaleSize(HandbookSearchFontSizes.articleDescription * 1.43),
    color: HandbookSearchColors.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: scaleSize(48),
  },
  emptyText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(16),
    color: HandbookSearchColors.textSecondary,
  },
  loadingContainer: {
    paddingHorizontal: scaleSize(HandbookSearchSpacing.articlePaddingHorizontal),
    paddingVertical: scaleSize(32),
    alignItems: 'center',
    gap: scaleSize(16),
  },
  loadingText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: HandbookSearchColors.textSecondary,
  },
  errorContainer: {
    paddingHorizontal: scaleSize(HandbookSearchSpacing.articlePaddingHorizontal),
    paddingVertical: scaleSize(32),
    alignItems: 'center',
  },
  errorText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: scaleSize(14),
    lineHeight: scaleSize(20),
    color: HandbookSearchColors.primary,
    textAlign: 'center',
  },
});

