/**
 * Post Controller
 * Handle posts CRUD endpoints
 */

const { Post, User, Like, Relationship } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');
const path = require('path');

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
    // ✅ Get user's family members to show family posts
    const relationships = await Relationship.find({
      $or: [
        { motherId: req.userId, status: 'accepted' },
        { familyId: req.userId, status: 'accepted' },
      ],
    }).select('motherId familyId');

    // Extract all family member IDs (both mother and family)
    const familyMemberIds = new Set();
    relationships.forEach(rel => {
      if (rel.motherId.toString() !== req.userId.toString()) {
        familyMemberIds.add(rel.motherId.toString());
      }
      if (rel.familyId.toString() !== req.userId.toString()) {
        familyMemberIds.add(rel.familyId.toString());
      }
    });

    // Authenticated - show:
    // 1. Public posts (all users)
    // 2. Own posts (any visibility)
    // 3. Family posts from connected family members
    query.$or = [
      { visibility: 'public' },
      { authorId: req.userId },
      { 
        visibility: 'family',
        authorId: { $in: Array.from(familyMemberIds) },
      },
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

  // ✅ Check if user liked/bookmarked each post (like getComments pattern)
  let postsWithLikeStatus = posts;
  if (req.userId) {
    const postIds = posts.map(p => p._id);

    const [userLikes, userBookmarks] = await Promise.all([
      Like.find({
        userId: req.userId,
        targetType: 'post',
        targetId: { $in: postIds },
      }).select('targetId'),
      // TODO: Add Bookmark model check if needed
    ]);

    const likedPostIds = new Set(userLikes.map(l => l.targetId.toString()));

    postsWithLikeStatus = posts.map(post => ({
      ...post.toObject(),
      isLiked: likedPostIds.has(post._id.toString()),
      isBookmarked: false, // TODO: Implement bookmark check
    }));
  }

  res.status(200).json({
    success: true,
    data: {
      posts: postsWithLikeStatus,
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

  // ✅ Check if user liked/bookmarked this post
  let postData = post.toObject();
  if (req.userId) {
    const [userLike] = await Promise.all([
      Like.findOne({
        userId: req.userId,
        targetType: 'post',
        targetId: id,
      }),
    ]);

    postData.isLiked = !!userLike;
    postData.isBookmarked = false; // TODO: Implement
  }

  res.status(200).json({
    success: true,
    data: {
      post: postData,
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

/**
 * @route   POST /api/posts/upload-images
 * @desc    Upload post images
 * @access  Private
 */
exports.uploadImages = asyncHandler(async (req, res) => {
  console.log('[PostController] Upload images request received');
  console.log('[PostController] Files count:', req.files ? req.files.length : 0);
  console.log('[PostController] User ID:', req.user?.id);

  // Validate request
  if (!req.files || req.files.length === 0) {
    console.error('[PostController] No files in request');
    throw new APIError('Không có ảnh nào được gửi lên', 400);
  }

  // Validate file count
  if (req.files.length > 10) {
    console.error('[PostController] Too many files:', req.files.length);
    throw new APIError('Chỉ được tải lên tối đa 10 ảnh', 400);
  }

  try {
    // Generate URLs for uploaded files
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    console.log('[PostController] Base URL:', baseUrl);

    const imageUrls = req.files.map((file, index) => {
      console.log(`[PostController] Processing file ${index + 1}:`, {
        filename: file.filename,
        originalname: file.originalname,
        size: file.size,
        mimetype: file.mimetype
      });

      return `${baseUrl}/uploads/posts/${file.filename}`;
    });

    console.log('[PostController] Generated URLs:', imageUrls);

    res.status(200).json({
      success: true,
      message: 'Tải ảnh lên thành công',
      data: {
        urls: imageUrls,
        count: imageUrls.length,
      },
    });
  } catch (error) {
    console.error('[PostController] Error processing uploaded files:', error);
    throw new APIError('Lỗi xử lý file ảnh', 500);
  }
});

