/**
 * Post Controller
 * Handle posts CRUD endpoints
 */

const { Post, User } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

/**
 * @route   POST /api/posts
 * @desc    Create new post
 * @access  Private
 */
exports.createPost = asyncHandler(async (req, res) => {
  const { content, images, visibility, allowComments, tags, category } = req.body;

  const post = await Post.create({
    authorId: req.userId,
    content,
    images: images || [],
    visibility: visibility || 'public',
    allowComments: allowComments !== undefined ? allowComments : true,
    tags: tags || [],
    category: category || 'general',
  });

  // Increment user posts count
  await User.findByIdAndUpdate(req.userId, {
    $inc: { 'stats.postsCount': 1 },
  });

  // Populate author
  await post.populate('authorId', 'name avatar role');

  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    data: {
      post,
    },
  });
});

/**
 * @route   GET /api/posts
 * @desc    Get posts feed (with pagination)
 * @access  Public
 */
exports.getPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, userId } = req.query;

  const query = { isActive: true };

  // Filter by category
  if (category) {
    query.category = category;
  }

  // Filter by user
  if (userId) {
    query.authorId = userId;
  }

  // Visibility filter
  if (!req.userId) {
    // Not authenticated - only public posts
    query.visibility = 'public';
  } else {
    // Authenticated - public + own posts
    query.$or = [
      { visibility: 'public' },
      { authorId: req.userId },
      // TODO: Add family visibility logic
    ];
  }

  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name avatar role'),
    Post.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      posts,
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
 * @route   GET /api/posts/:id
 * @desc    Get single post
 * @access  Public
 */
exports.getPost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findById(id).populate('authorId', 'name avatar role bio');

  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  // Check visibility
  if (post.visibility === 'private' && post.authorId._id.toString() !== req.userId?.toString()) {
    throw new APIError('Post not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      post,
    },
  });
});

/**
 * @route   PUT /api/posts/:id
 * @desc    Update post
 * @access  Private
 */
exports.updatePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content, images, visibility, allowComments, tags, category } = req.body;

  const post = await Post.findById(id);

  if (!post) {
    throw new APIError('Post not found', 404);
  }

  // Check ownership
  if (post.authorId.toString() !== req.userId.toString()) {
    throw new APIError('Unauthorized', 403);
  }

  // Update fields
  if (content) post.content = content;
  if (images !== undefined) post.images = images;
  if (visibility) post.visibility = visibility;
  if (allowComments !== undefined) post.allowComments = allowComments;
  if (tags !== undefined) post.tags = tags;
  if (category) post.category = category;

  post.editedAt = new Date();
  await post.save();

  await post.populate('authorId', 'name avatar role');

  res.status(200).json({
    success: true,
    message: 'Post updated successfully',
    data: {
      post,
    },
  });
});

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete post (soft delete)
 * @access  Private
 */
exports.deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findById(id);

  if (!post) {
    throw new APIError('Post not found', 404);
  }

  // Check ownership
  if (post.authorId.toString() !== req.userId.toString()) {
    throw new APIError('Unauthorized', 403);
  }

  // Soft delete
  post.isActive = false;
  await post.save();

  // Decrement user posts count
  await User.findByIdAndUpdate(req.userId, {
    $inc: { 'stats.postsCount': -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully',
  });
});

/**
 * @route   GET /api/posts/user/:userId
 * @desc    Get user's posts
 * @access  Public
 */
exports.getUserPosts = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const query = {
    authorId: userId,
    isActive: true,
  };

  // Visibility filter
  if (!req.userId || req.userId.toString() !== userId) {
    query.visibility = 'public';
  }

  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name avatar role'),
    Post.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

