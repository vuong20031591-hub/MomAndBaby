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
    scaleSize
} from '@/constants/category-detail';
import handbookService, { HandbookArticle, HandbookCategory } from '@/services/handbook.service';
import { getImageUrl } from '@/utils/image-url';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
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
    <Image source={{ uri: getImageUrl(thumbnail) || thumbnail }} style={styles.thumbnail} resizeMode="cover" />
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

interface CategoryDetailScreenState {
  category: HandbookCategory | null;
  articles: HandbookArticle[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  // Animation values
  headerOpacity: Animated.Value;
  contentOpacity: Animated.Value;
  contentTranslateY: Animated.Value;
}

export class CategoryDetailScreen extends Component<
  CategoryDetailScreenProps,
  CategoryDetailScreenState
> {
  constructor(props: CategoryDetailScreenProps) {
    super(props);
    this.state = {
      category: null,
      articles: [],
      loading: true,
      refreshing: false,
      error: null,
      // Animation values
      headerOpacity: new Animated.Value(0),
      contentOpacity: new Animated.Value(0),
      contentTranslateY: new Animated.Value(30),
    };
  }

  async componentDidMount() {
    await this.loadData();
  }

  loadData = async () => {
    try {
      this.setState({ loading: true, error: null });

      // Load category and articles from API
      const [categoryData, articlesData] = await Promise.all([
        handbookService.getCategory(this.props.categoryId),
        handbookService.getArticlesByCategory(this.props.categoryId),
      ]);

      this.setState({
        category: categoryData,
        articles: articlesData.articles,
        loading: false,
      });

      // Trigger animations after data loaded
      this.startAnimations();
    } catch (err) {
      this.setState({
        error: err instanceof Error ? err.message : 'Không thể tải dữ liệu',
        loading: false,
      });
      Alert.alert('Lỗi', 'Không thể tải dữ liệu. Vui lòng thử lại.');
    }
  };

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    try {
      const [categoryData, articlesData] = await Promise.all([
        handbookService.getCategory(this.props.categoryId),
        handbookService.getArticlesByCategory(this.props.categoryId),
      ]);
      this.setState({
        category: categoryData,
        articles: articlesData.articles,
      });
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải lại dữ liệu');
    } finally {
      this.setState({ refreshing: false });
    }
  };

  startAnimations = () => {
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
  };

  handleBack = () => {
    router.back();
  };

  handleArticlePress = (articleId: string) => {
    router.push(`/handbook-article/${articleId}` as any);
  };

  render() {
    const { category, articles, loading, error, headerOpacity, contentOpacity, contentTranslateY } = this.state;

    // Loading state
    if (loading) {
      return (
        <View style={styles.container}>
          <StatusBar barStyle="dark-content" />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={CategoryDetailColors.primary} />
            <Text style={styles.loadingText}>Đang tải...</Text>
          </View>
        </View>
      );
    }

    // Error state
    if (error || !category) {
      return (
        <View style={styles.container}>
          <StatusBar barStyle="dark-content" />
          <View style={styles.headerBar}>
            <BackButton onPress={this.handleBack} />
          </View>
          <View style={styles.loadingContainer}>
            <Text style={styles.errorText}>{error || 'Không tìm thấy danh mục'}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header Image with Gradients */}
        <Animated.View style={[styles.headerContainer, { opacity: headerOpacity }]}>
          {/* Background Image */}
          <Image source={{ uri: getImageUrl(category.image) || category.image }} style={styles.headerImage} resizeMode="cover" />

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
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={this.handleRefresh}
              colors={[CategoryDetailColors.primary]}
              tintColor={CategoryDetailColors.primary}
            />
          }
        >
          <Animated.View
            style={{
              opacity: contentOpacity,
              transform: [{ translateY: contentTranslateY }],
            }}>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scaleSize(CategoryDetailSpacing.contentHorizontal),
  },
  loadingText: {
    fontSize: scaleSize(CategoryDetailFontSizes.articleDescription),
    color: CategoryDetailColors.textSecondary,
    marginTop: scaleSize(16),
  },
  errorText: {
    fontSize: scaleSize(CategoryDetailFontSizes.articleDescription),
    color: CategoryDetailColors.error || '#FF3B30',
    textAlign: 'center',
  },
});

