/**
 * Engagement Controller
 * Handle likes, comments, shares, bookmarks
 */

const { Post, Comment, Like, Share, Bookmark, Notification } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

// ==================== LIKES ====================

/**
 * @route   POST /api/posts/:id/like
 * @desc    Like a post
 * @access  Private
 */
exports.likePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if post exists
  const post = await Post.findById(id);
  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  // Check if already liked
  const existingLike = await Like.findOne({
    userId: req.userId,
    targetType: 'post',
    targetId: id,
  });

  if (existingLike) {
    throw new APIError('Post already liked', 400);
  }

  // Create like
  await Like.create({
    userId: req.userId,
    targetType: 'post',
    targetId: id,
  });

  // Increment likes count
  post.engagement.likesCount += 1;
  await post.save();

  // Create notification
  if (post.authorId.toString() !== req.userId.toString()) {
    await Notification.create({
      recipientId: post.authorId,
      senderId: req.userId,
      type: 'like',
      targetType: 'post',
      targetId: id,
      content: `${req.user.name} liked your post`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Post liked successfully',
    data: {
      likesCount: post.engagement.likesCount,
    },
  });
});

/**
 * @route   DELETE /api/posts/:id/like
 * @desc    Unlike a post
 * @access  Private
 */
exports.unlikePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Delete like
  const result = await Like.deleteOne({
    userId: req.userId,
    targetType: 'post',
    targetId: id,
  });

  if (result.deletedCount === 0) {
    throw new APIError('Like not found', 404);
  }

  // Decrement likes count
  await Post.findByIdAndUpdate(id, {
    $inc: { 'engagement.likesCount': -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Post unliked successfully',
  });
});

// ==================== COMMENTS ====================

/**
 * @route   POST /api/posts/:id/comments
 * @desc    Add comment to post
 * @access  Private
 */
exports.addComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content, parentCommentId, replyToUserId } = req.body;

  // Check if post exists
  const post = await Post.findById(id);
  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  if (!post.allowComments) {
    throw new APIError('Comments are disabled for this post', 403);
  }

  // Create comment
  const comment = await Comment.create({
    postId: id,
    authorId: req.userId,
    content,
    parentCommentId: parentCommentId || null,
    replyToUserId: replyToUserId || null,
  });

  // Increment comments count
  post.engagement.commentsCount += 1;
  await post.save();

  // Increment replies count if it's a reply
  if (parentCommentId) {
    await Comment.findByIdAndUpdate(parentCommentId, {
      $inc: { repliesCount: 1 },
    });
  }

  // Create notification
  if (post.authorId.toString() !== req.userId.toString()) {
    await Notification.create({
      recipientId: post.authorId,
      senderId: req.userId,
      type: 'comment',
      targetType: 'post',
      targetId: id,
      content: `${req.user.name} commented on your post`,
    });
  }

  await comment.populate('authorId', 'name avatar role');

  res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    data: {
      comment,
    },
  });
});

/**
 * @route   GET /api/posts/:id/comments
 * @desc    Get post comments
 * @access  Public
 */
exports.getComments = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find({ postId: id, parentCommentId: null, isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name avatar role'),
    Comment.countDocuments({ postId: id, parentCommentId: null, isActive: true }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      comments,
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
 * @route   DELETE /api/comments/:id
 * @desc    Delete comment
 * @access  Private
 */
exports.deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const comment = await Comment.findById(id);

  if (!comment) {
    throw new APIError('Comment not found', 404);
  }

  // Check ownership
  if (comment.authorId.toString() !== req.userId.toString()) {
    throw new APIError('Unauthorized', 403);
  }

  // Soft delete
  comment.isActive = false;
  await comment.save();

  // Decrement comments count
  await Post.findByIdAndUpdate(comment.postId, {
    $inc: { 'engagement.commentsCount': -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully',
  });
});

// ==================== SHARES ====================

/**
 * @route   POST /api/posts/:id/share
 * @desc    Share a post
 * @access  Private
 */
exports.sharePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { shareType, quoteContent, platform } = req.body;

  // Check if post exists
  const post = await Post.findById(id);
  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  // Create share
  await Share.create({
    userId: req.userId,
    postId: id,
    shareType: shareType || 'repost',
    quoteContent: quoteContent || null,
    platform: platform || null,
  });

  // Increment shares count
  post.engagement.sharesCount += 1;
  await post.save();

  // Create notification
  if (post.authorId.toString() !== req.userId.toString()) {
    await Notification.create({
      recipientId: post.authorId,
      senderId: req.userId,
      type: 'share',
      targetType: 'post',
      targetId: id,
      content: `${req.user.name} shared your post`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Post shared successfully',
    data: {
      sharesCount: post.engagement.sharesCount,
    },
  });
});

// ==================== BOOKMARKS ====================

/**
 * @route   POST /api/posts/:id/bookmark
 * @desc    Bookmark a post
 * @access  Private
 */
exports.bookmarkPost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { collectionName, notes } = req.body;

  // Check if post exists
  const post = await Post.findById(id);
  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  // Check if already bookmarked
  const existingBookmark = await Bookmark.findOne({
    userId: req.userId,
    postId: id,
  });

  if (existingBookmark) {
    throw new APIError('Post already bookmarked', 400);
  }

  // Create bookmark
  await Bookmark.create({
    userId: req.userId,
    postId: id,
    collectionName: collectionName || null,
    notes: notes || '',
  });

  // Increment bookmarks count
  post.engagement.bookmarksCount += 1;
  await post.save();

  res.status(200).json({
    success: true,
    message: 'Post bookmarked successfully',
  });
});

/**
 * @route   DELETE /api/posts/:id/bookmark
 * @desc    Remove bookmark
 * @access  Private
 */
exports.removeBookmark = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Delete bookmark
  const result = await Bookmark.deleteOne({
    userId: req.userId,
    postId: id,
  });

  if (result.deletedCount === 0) {
    throw new APIError('Bookmark not found', 404);
  }

  // Decrement bookmarks count
  await Post.findByIdAndUpdate(id, {
    $inc: { 'engagement.bookmarksCount': -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Bookmark removed successfully',
  });
});

/**
 * @route   GET /api/bookmarks
 * @desc    Get user's bookmarks
 * @access  Private
 */
exports.getBookmarks = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, collectionName } = req.query;

  const query = { userId: req.userId };
  if (collectionName) {
    query.collectionName = collectionName;
  }

  const skip = (page - 1) * limit;

  const [bookmarks, total] = await Promise.all([
    Bookmark.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate({
        path: 'postId',
        populate: { path: 'authorId', select: 'name avatar role' },
      }),
    Bookmark.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      bookmarks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

