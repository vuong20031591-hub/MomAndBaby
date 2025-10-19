/**
 * Handbook Controller
 * Xử lý các request liên quan đến cẩm nang
 */

const { HandbookCategory, HandbookArticle } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

/**
 * @route   GET /api/handbook/categories
 * @desc    Get all handbook categories
 * @access  Public
 */
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await HandbookCategory.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .select('-__v');

  res.status(200).json({
    success: true,
    data: categories,
  });
});

/**
 * @route   GET /api/handbook/categories/:categoryId
 * @desc    Get category by ID
 * @access  Public
 */
exports.getCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  const category = await HandbookCategory.findOne({ 
    categoryId, 
    isActive: true 
  }).select('-__v');

  if (!category) {
    throw new APIError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: category,
  });
});

/**
 * @route   GET /api/handbook/categories/:categoryId/articles
 * @desc    Get articles by category
 * @access  Public
 */
exports.getArticlesByCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  // Check if category exists
  const category = await HandbookCategory.findOne({ 
    categoryId, 
    isActive: true 
  });

  if (!category) {
    throw new APIError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const articles = await HandbookArticle.find({ 
    categoryId, 
    isPublished: true 
  })
    .sort({ order: 1, publishedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('-contents -__v'); // Exclude full content for list view

  const total = await HandbookArticle.countDocuments({ 
    categoryId, 
    isPublished: true 
  });

  res.status(200).json({
    success: true,
    data: {
      category,
      articles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

/**
 * @route   GET /api/handbook/articles/:articleId
 * @desc    Get article detail by ID
 * @access  Public
 */
exports.getArticle = asyncHandler(async (req, res) => {
  const { articleId } = req.params;

  const article = await HandbookArticle.findOne({
    articleId,
    isPublished: true
  }).select('-__v');

  if (!article) {
    throw new APIError('Article not found', 404, 'ARTICLE_NOT_FOUND');
  }

  // Increment views
  await article.incrementViews();

  // Get category info
  const category = await HandbookCategory.findOne({
    categoryId: article.categoryId
  }).select('categoryId title');

  // Check if user liked this article (if authenticated)
  let isLiked = false;
  if (req.userId) {
    const Like = require('../models/Like');
    const like = await Like.findOne({
      userId: req.userId,
      targetType: 'article',
      targetId: article._id,
    });
    isLiked = !!like;
  }

  res.status(200).json({
    success: true,
    data: {
      ...article.toObject(),
      category,
      isLiked,
    },
  });
});

/**
 * @route   GET /api/handbook/articles
 * @desc    Get all articles (with optional filters)
 * @access  Public
 */
exports.getAllArticles = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 20, 
    categoryId, 
    search,
    tags 
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Build query
  const query = { isPublished: true };

  if (categoryId) {
    query.categoryId = categoryId;
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (tags) {
    const tagArray = Array.isArray(tags) ? tags : [tags];
    query.tags = { $in: tagArray };
  }

  const articles = await HandbookArticle.find(query)
    .sort({ publishedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('-contents -__v');

  const total = await HandbookArticle.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      articles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

/**
 * @route   GET /api/handbook/search
 * @desc    Search articles
 * @access  Public
 */
exports.searchArticles = asyncHandler(async (req, res) => {
  const { q, categoryId, page = 1, limit = 20 } = req.query;

  if (!q || q.trim().length < 2) {
    throw new APIError('Search query must be at least 2 characters', 400, 'INVALID_SEARCH_QUERY');
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {
    isPublished: true,
    $or: [
      { title: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
    ],
  };

  if (categoryId) {
    query.categoryId = categoryId;
  }

  const articles = await HandbookArticle.find(query)
    .sort({ views: -1, publishedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('-contents -__v');

  const total = await HandbookArticle.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      query: q,
      articles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

/**
 * @route   POST /api/handbook/articles/:articleId/like
 * @desc    Like an article
 * @access  Private
 */
exports.likeArticle = asyncHandler(async (req, res) => {
  const { articleId } = req.params;

  const article = await HandbookArticle.findOne({ articleId });

  if (!article) {
    throw new APIError('Article not found', 404, 'ARTICLE_NOT_FOUND');
  }

  article.likes += 1;
  await article.save();

  res.status(200).json({
    success: true,
    data: {
      articleId,
      likes: article.likes,
    },
  });
});

