/**
 * Admin Controller
 * Quản lý users, posts, reports cho admin panel
 */

const { User, Post, PostReport, HandbookArticle, HandbookCategory, Comment, Like, Relationship, Setting } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');
const { generateArticle, generateThumbnail } = require('../services/aiService');

// ==================== DASHBOARD STATS ====================

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalPosts,
    pendingReports,
    totalArticles,
    pregnantUsers,
    familyUsers,
    activePosts,
    todayUsers,
  ] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    PostReport.countDocuments({ status: 'pending' }),
    HandbookArticle.countDocuments(),
    User.countDocuments({ role: 'pregnant' }),
    User.countDocuments({ role: 'family' }),
    Post.countDocuments({ isActive: true }),
    User.countDocuments({
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        pregnantUsers,
        familyUsers,
        totalPosts,
        activePosts,
        pendingReports,
        totalArticles,
        todayUsers,
      },
    },
  });
});

// ==================== USERS MANAGEMENT ====================

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with pagination
 * @access  Private (Admin)
 */
exports.getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, isActive, search } = req.query;

  const query = {};

  // Filter by role
  if (role) {
    query.role = role;
  }

  // Filter by active status
  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  // Search by name or phone
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password'),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get user details
 * @access  Private (Admin)
 */
exports.getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id).select('-password');

  if (!user) {
    throw new APIError('User not found', 404);
  }

  // Get user's posts count
  const postsCount = await Post.countDocuments({ authorId: id });

  // Get relationships
  const relationships = await Relationship.find({
    $or: [{ motherId: id }, { familyId: id }],
  })
    .populate('motherId', 'name avatar phone')
    .populate('familyId', 'name avatar phone');

  res.status(200).json({
    success: true,
    data: {
      user: {
        ...user.toObject(),
        postsCount,
        relationships,
      },
    },
  });
});

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Update user
 * @access  Private (Admin)
 */
exports.updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, bio, isActive } = req.body;

  const user = await User.findById(id);

  if (!user) {
    throw new APIError('User not found', 404);
  }

  // Update fields
  if (name) user.name = name;
  if (email !== undefined) user.email = email;
  if (bio !== undefined) user.bio = bio;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: {
      user,
    },
  });
});

/**
 * @route   PUT /api/admin/users/:id/deactivate
 * @desc    Deactivate user account
 * @access  Private (Admin)
 */
exports.deactivateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );

  if (!user) {
    throw new APIError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'User deactivated successfully',
    data: {
      user,
    },
  });
});

/**
 * @route   PUT /api/admin/users/:id/activate
 * @desc    Activate user account
 * @access  Private (Admin)
 */
exports.activateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByIdAndUpdate(
    id,
    { isActive: true },
    { new: true }
  );

  if (!user) {
    throw new APIError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'User activated successfully',
    data: {
      user,
    },
  });
});

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user (hard delete - use with caution)
 * @access  Private (Admin)
 */
exports.deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByIdAndDelete(id);

  if (!user) {
    throw new APIError('User not found', 404);
  }

  // TODO: Xử lý cleanup data liên quan (posts, comments, likes, relationships)

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
});

// ==================== POSTS MANAGEMENT ====================

/**
 * @route   GET /api/admin/posts
 * @desc    Get all posts with pagination
 * @access  Private (Admin)
 */
exports.getAllPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, visibility, category, userId } = req.query;

  const query = {};

  if (visibility) query.visibility = visibility;
  if (category) query.category = category;
  if (userId) query.authorId = userId;

  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name avatar role phone'),
    Post.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @route   GET /api/admin/posts/:id
 * @desc    Get post details
 * @access  Private (Admin)
 */
exports.getPostById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findById(id).populate('authorId', 'name avatar role phone');

  if (!post) {
    throw new APIError('Post not found', 404);
  }

  // Get comments count
  const commentsCount = await Comment.countDocuments({ postId: id, isActive: true });

  // Get reports
  const reports = await PostReport.find({ postId: id })
    .populate('reportedBy', 'name phone')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      post: {
        ...post.toObject(),
        commentsCount,
        reports,
      },
    },
  });
});

/**
 * @route   DELETE /api/admin/posts/:id
 * @desc    Delete post (hard delete)
 * @access  Private (Admin)
 */
exports.deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findByIdAndDelete(id);

  if (!post) {
    throw new APIError('Post not found', 404);
  }

  // Decrement user posts count
  await User.findByIdAndUpdate(post.authorId, {
    $inc: { 'stats.postsCount': -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully',
  });
});

/**
 * @route   PUT /api/admin/posts/:id/hide
 * @desc    Hide post (soft delete)
 * @access  Private (Admin)
 */
exports.hidePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );

  if (!post) {
    throw new APIError('Post not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Post hidden successfully',
    data: {
      post,
    },
  });
});

// ==================== REPORTS MANAGEMENT ====================

/**
 * @route   GET /api/admin/reports
 * @desc    Get all reports with pagination
 * @access  Private (Admin)
 */
exports.getAllReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, reason } = req.query;

  const query = {};

  if (status) query.status = status;
  if (reason) query.reason = reason;

  const skip = (page - 1) * limit;

  const [reports, total] = await Promise.all([
    PostReport.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('postId', 'content images authorId')
      .populate('reportedBy', 'name phone avatar')
      .populate({
        path: 'postId',
        populate: {
          path: 'authorId',
          select: 'name phone avatar',
        },
      }),
    PostReport.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @route   GET /api/admin/reports/:id
 * @desc    Get report details
 * @access  Private (Admin)
 */
exports.getReportById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const report = await PostReport.findById(id)
    .populate('postId')
    .populate('reportedBy', 'name phone avatar')
    .populate('reviewedBy', 'name phone');

  if (!report) {
    throw new APIError('Report not found', 404);
  }

  // Populate post author
  if (report.postId) {
    await report.postId.populate('authorId', 'name phone avatar');
  }

  res.status(200).json({
    success: true,
    data: {
      report,
    },
  });
});

/**
 * @route   PUT /api/admin/reports/:id/status
 * @desc    Update report status
 * @access  Private (Admin)
 */
exports.updateReportStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, action, notes } = req.body;

  const report = await PostReport.findById(id);

  if (!report) {
    throw new APIError('Report not found', 404);
  }

  // Update report
  report.status = status;
  if (action) report.action = action;
  if (notes) report.reviewNotes = notes;
  report.reviewedBy = req.userId;
  report.reviewedAt = new Date();

  await report.save();

  // Apply action if specified
  if (action && report.postId) {
    switch (action) {
      case 'content_removed':
        await Post.findByIdAndUpdate(report.postId, { isActive: false });
        break;
      case 'user_suspended':
        const post = await Post.findById(report.postId);
        if (post) {
          await User.findByIdAndUpdate(post.authorId, { isActive: false });
        }
        break;
    }
  }

  res.status(200).json({
    success: true,
    message: 'Report updated successfully',
    data: {
      report,
    },
  });
});

/**
 * @route   PUT /api/admin/reports/:id/dismiss
 * @desc    Dismiss report
 * @access  Private (Admin)
 */
exports.dismissReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;

  const report = await PostReport.findByIdAndUpdate(
    id,
    {
      status: 'dismissed',
      reviewedBy: req.userId,
      reviewedAt: new Date(),
      reviewNotes: notes || 'Report dismissed by admin',
    },
    { new: true }
  );

  if (!report) {
    throw new APIError('Report not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Report dismissed successfully',
    data: {
      report,
    },
  });
});

// ==================== HANDBOOK MANAGEMENT ====================

/**
 * @route   GET /api/admin/handbook/categories
 * @desc    Get all handbook categories
 * @access  Private (Admin)
 */
exports.getHandbookCategories = asyncHandler(async (req, res) => {
  const categories = await HandbookCategory.find().sort({ order: 1 });

  res.status(200).json({
    success: true,
    data: {
      categories,
    },
  });
});

/**
 * @route   POST /api/admin/handbook/categories
 * @desc    Create handbook category
 * @access  Private (Admin)
 */
exports.createHandbookCategory = asyncHandler(async (req, res) => {
  const { categoryId, title, description, image, order, isActive } = req.body;

  const category = await HandbookCategory.create({
    categoryId,
    title,
    description,
    image,
    order,
    isActive,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: {
      category,
    },
  });
});

/**
 * @route   PUT /api/admin/handbook/categories/:id
 * @desc    Update handbook category
 * @access  Private (Admin)
 */
exports.updateHandbookCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const category = await HandbookCategory.findByIdAndUpdate(id, updates, { new: true });

  if (!category) {
    throw new APIError('Category not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: {
      category,
    },
  });
});

/**
 * @route   DELETE /api/admin/handbook/categories/:id
 * @desc    Delete handbook category
 * @access  Private (Admin)
 */
exports.deleteHandbookCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const category = await HandbookCategory.findByIdAndDelete(id);

  if (!category) {
    throw new APIError('Category not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
});

/**
 * @route   GET /api/admin/handbook/articles
 * @desc    Get all handbook articles
 * @access  Private (Admin)
 */
exports.getHandbookArticles = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, categoryId, isPublished } = req.query;

  const query = {};
  if (categoryId) query.categoryId = categoryId;
  if (isPublished !== undefined) query.isPublished = isPublished === 'true';

  const skip = (page - 1) * limit;

  const [articles, total] = await Promise.all([
    HandbookArticle.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    HandbookArticle.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: articles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @route   POST /api/admin/handbook/articles
 * @desc    Create handbook article
 * @access  Private (Admin)
 */
exports.createHandbookArticle = asyncHandler(async (req, res) => {
  const article = await HandbookArticle.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Article created successfully',
    data: {
      article,
    },
  });
});

/**
 * @route   PUT /api/admin/handbook/articles/:id
 * @desc    Update handbook article
 * @access  Private (Admin)
 */
exports.updateHandbookArticle = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await HandbookArticle.findByIdAndUpdate(id, req.body, { new: true });

  if (!article) {
    throw new APIError('Article not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Article updated successfully',
    data: {
      article,
    },
  });
});

/**
 * @route   PUT /api/admin/handbook/articles/:id/publish
 * @desc    Publish article
 * @access  Private (Admin)
 */
exports.publishHandbookArticle = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await HandbookArticle.findByIdAndUpdate(
    id,
    { isPublished: true, publishedAt: new Date() },
    { new: true }
  );

  if (!article) {
    throw new APIError('Article not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Article published successfully',
    data: {
      article,
    },
  });
});

/**
 * @route   PUT /api/admin/handbook/articles/:id/unpublish
 * @desc    Unpublish article
 * @access  Private (Admin)
 */
exports.unpublishHandbookArticle = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await HandbookArticle.findByIdAndUpdate(
    id,
    { isPublished: false },
    { new: true }
  );

  if (!article) {
    throw new APIError('Article not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Article unpublished successfully',
    data: {
      article,
    },
  });
});

/**
 * @route   DELETE /api/admin/handbook/articles/:id
 * @desc    Delete handbook article
 * @access  Private (Admin)
 */
exports.deleteHandbookArticle = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await HandbookArticle.findByIdAndDelete(id);

  if (!article) {
    throw new APIError('Article not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Article deleted successfully',
  });
});

/**
 * @route   POST /api/admin/handbook/generate
 * @desc    Generate handbook article using AI with SEO optimization
 * @access  Private (Admin)
 */
exports.generateHandbookArticle = asyncHandler(async (req, res) => {
  const { categoryId, topic } = req.body;

  if (!categoryId || !topic) {
    throw new APIError('Category ID and topic are required', 400);
  }

  // Verify category exists
  const category = await HandbookCategory.findOne({ categoryId });
  if (!category) {
    throw new APIError('Category not found', 404);
  }

  // Generate article using AI (now includes SEO optimization)
  const generatedArticle = await generateArticle({ categoryId, topic });

  res.status(200).json({
    success: true,
    message: 'SEO-optimized article generated successfully',
    data: {
      article: generatedArticle,
    },
  });
});

/**
 * @route   POST /api/admin/handbook/generate-image
 * @desc    Generate thumbnail image for article using AI
 * @access  Private (Admin)
 */
exports.generateArticleImage = asyncHandler(async (req, res) => {
  const { topic, title, style = 'photorealistic' } = req.body;

  if (!topic || !title) {
    throw new APIError('Topic and title are required', 400);
  }

  // Validate style
  const validStyles = ['photorealistic', 'illustration', 'minimalist'];
  if (!validStyles.includes(style)) {
    throw new APIError(`Invalid style. Must be one of: ${validStyles.join(', ')}`, 400);
  }

  // Generate image using AI
  const imageData = await generateThumbnail({ topic, title, style });

  res.status(200).json({
    success: true,
    message: 'Image generation completed',
    data: imageData,
  });
});

// ==================== SETTINGS MANAGEMENT ====================

/**
 * @route   GET /api/admin/settings
 * @desc    Get all settings
 * @access  Private (Admin)
 */
exports.getAllSettings = asyncHandler(async (req, res) => {
  const settings = await Setting.find().sort({ key: 1 });

  res.status(200).json({
    success: true,
    count: settings.length,
    data: settings,
  });
});

/**
 * @route   GET /api/admin/settings/:key
 * @desc    Get single setting by key
 * @access  Private (Admin)
 */
exports.getSettingByKey = asyncHandler(async (req, res) => {
  const { key } = req.params;

  const setting = await Setting.findOne({ key });

  if (!setting) {
    throw new APIError(`Setting with key '${key}' not found`, 404);
  }

  res.status(200).json({
    success: true,
    data: setting,
  });
});

/**
 * @route   PUT /api/admin/settings/:key
 * @desc    Update or create setting
 * @access  Private (Admin)
 */
exports.updateSetting = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { value, description } = req.body;

  if (!value) {
    throw new APIError('Value is required', 400);
  }

  const setting = await Setting.setValue(
    key,
    value,
    req.user._id,
    description || ''
  );

  res.status(200).json({
    success: true,
    message: 'Setting updated successfully',
    data: setting,
  });
});

/**
 * @route   DELETE /api/admin/settings/:key
 * @desc    Delete setting
 * @access  Private (Admin)
 */
exports.deleteSetting = asyncHandler(async (req, res) => {
  const { key } = req.params;

  const setting = await Setting.findOneAndDelete({ key });

  if (!setting) {
    throw new APIError(`Setting with key '${key}' not found`, 404);
  }

  res.status(200).json({
    success: true,
    message: 'Setting deleted successfully',
  });
});
