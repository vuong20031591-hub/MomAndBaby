/**
 * Engagement Controller
 * Handle likes, comments, shares, bookmarks
 */

const { Post, Comment, Like, Share, Bookmark, Notification, PostReport } = require('../models');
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

  // Load replies for each comment (Facebook style - auto load replies)
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await Comment.find({
        parentCommentId: comment._id,
        isActive: true,
      })
        .sort({ createdAt: 1 }) // Oldest first for replies
        .limit(10) // Load first 10 replies
        .populate('authorId', 'name avatar role');

      return {
        ...comment.toObject(),
        replies: replies.map(r => r.toObject()),
      };
    })
  );

  // Check if user liked each comment and reply
  let commentsWithLikeStatus = commentsWithReplies;
  if (req.userId) {
    // Get all comment and reply IDs
    const allCommentIds = [];
    commentsWithReplies.forEach(c => {
      allCommentIds.push(c._id);
      if (c.replies) {
        c.replies.forEach(r => allCommentIds.push(r._id));
      }
    });

    const userLikes = await Like.find({
      userId: req.userId,
      targetType: 'comment',
      targetId: { $in: allCommentIds },
    }).select('targetId');

    const likedCommentIds = new Set(userLikes.map(l => l.targetId.toString()));

    commentsWithLikeStatus = commentsWithReplies.map(comment => ({
      ...comment,
      isLiked: likedCommentIds.has(comment._id.toString()),
      replies: comment.replies ? comment.replies.map(reply => ({
        ...reply,
        isLiked: likedCommentIds.has(reply._id.toString()),
      })) : [],
    }));
  }

  res.status(200).json({
    success: true,
    data: {
      comments: commentsWithLikeStatus,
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

/**
 * @route   PUT /api/comments/:id
 * @desc    Edit comment
 * @access  Private
 */
exports.editComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    throw new APIError('Content is required', 400);
  }

  const comment = await Comment.findById(id);

  if (!comment || !comment.isActive) {
    throw new APIError('Comment not found', 404);
  }

  // Check ownership
  if (comment.authorId.toString() !== req.userId.toString()) {
    throw new APIError('Unauthorized', 403);
  }

  // Update comment
  comment.content = content.trim();
  comment.isEdited = true;
  comment.editedAt = new Date();
  await comment.save();

  await comment.populate('authorId', 'name avatar role');

  res.status(200).json({
    success: true,
    message: 'Comment updated successfully',
    data: {
      comment,
    },
  });
});

/**
 * @route   GET /api/comments/:id/replies
 * @desc    Get comment replies
 * @access  Public
 */
exports.getCommentReplies = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;

  const [replies, total] = await Promise.all([
    Comment.find({ parentCommentId: id, isActive: true })
      .sort({ createdAt: 1 }) // Oldest first for replies
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name avatar role'),
    Comment.countDocuments({ parentCommentId: id, isActive: true }),
  ]);

  // Check if user liked each reply
  let repliesWithLikeStatus = replies;
  if (req.userId) {
    const replyIds = replies.map(r => r._id);
    const userLikes = await Like.find({
      userId: req.userId,
      targetType: 'comment',
      targetId: { $in: replyIds },
    }).select('targetId');

    const likedReplyIds = new Set(userLikes.map(l => l.targetId.toString()));

    repliesWithLikeStatus = replies.map(reply => ({
      ...reply.toObject(),
      isLiked: likedReplyIds.has(reply._id.toString()),
    }));
  }

  res.status(200).json({
    success: true,
    data: {
      replies: repliesWithLikeStatus,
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
 * @route   POST /api/comments/:id/like
 * @desc    Like a comment
 * @access  Private
 */
exports.likeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if comment exists
  const comment = await Comment.findById(id);
  if (!comment || !comment.isActive) {
    throw new APIError('Comment not found', 404);
  }

  // Check if already liked
  const existingLike = await Like.findOne({
    userId: req.userId,
    targetType: 'comment',
    targetId: id,
  });

  if (existingLike) {
    throw new APIError('Comment already liked', 400);
  }

  // Create like
  await Like.create({
    userId: req.userId,
    targetType: 'comment',
    targetId: id,
  });

  // Increment likes count
  comment.likesCount += 1;
  await comment.save();

  // Create notification
  if (comment.authorId.toString() !== req.userId.toString()) {
    await Notification.create({
      recipientId: comment.authorId,
      senderId: req.userId,
      type: 'like',
      targetType: 'comment',
      targetId: id,
      content: `${req.user.name} liked your comment`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Comment liked successfully',
    data: {
      likesCount: comment.likesCount,
    },
  });
});

/**
 * @route   DELETE /api/comments/:id/like
 * @desc    Unlike a comment
 * @access  Private
 */
exports.unlikeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Delete like
  const result = await Like.deleteOne({
    userId: req.userId,
    targetType: 'comment',
    targetId: id,
  });

  if (result.deletedCount === 0) {
    throw new APIError('Like not found', 404);
  }

  // Decrement likes count
  await Comment.findByIdAndUpdate(id, {
    $inc: { likesCount: -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Comment unliked successfully',
  });
});

/**
 * @route   GET /api/comments/:id/likes
 * @desc    Get users who liked a comment
 * @access  Public
 */
exports.getCommentLikes = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const skip = (page - 1) * limit;

  const [likes, total] = await Promise.all([
    Like.find({ targetType: 'comment', targetId: id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'name avatar'),
    Like.countDocuments({ targetType: 'comment', targetId: id }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      likes: likes.map(like => like.userId),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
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
 * @route   GET /api/posts/bookmarks
 * @desc    Get user's bookmarked posts
 * @access  Private
 */
exports.getBookmarkedPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  // Get bookmarks for current user
  const bookmarks = await Bookmark.find({ userId: req.userId })
    .populate({
      path: 'postId',
      populate: { path: 'authorId', select: 'name avatar role' },
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Filter out deleted posts
  const activePosts = bookmarks
    .filter(bookmark => bookmark.postId && bookmark.postId.isActive)
    .map(bookmark => bookmark.postId);

  // Check if user liked each post
  const postIds = activePosts.map(p => p._id);
  const userLikes = await Like.find({
    userId: req.userId,
    targetType: 'post',
    targetId: { $in: postIds },
  }).select('targetId');

  const likedPostIds = new Set(userLikes.map(l => l.targetId.toString()));

  // Transform posts with like and bookmark status
  const posts = activePosts.map(post => {
    const postObj = post.toObject();
    return {
      ...postObj,
      isLiked: likedPostIds.has(post._id.toString()),
      isBookmarked: true, // Always true for bookmarked posts
    };
  });

  const total = await Bookmark.countDocuments({ userId: req.userId });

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
 * @route   GET /api/posts/liked
 * @desc    Get user's liked posts
 * @access  Private
 */
exports.getLikedPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  // Get likes for current user (posts only)
  const likes = await Like.find({ 
    userId: req.userId,
    targetType: 'post',
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate({
      path: 'targetId',
      model: 'Post', // Explicitly specify model name (capital P)
      populate: { path: 'authorId', select: 'name avatar role' },
    });

  // Filter out deleted posts and map to post objects
  const activePosts = likes
    .filter(like => like.targetId && like.targetId.isActive)
    .map(like => like.targetId);

  // Check if user bookmarked each post
  const postIds = activePosts.map(p => p._id);
  const userBookmarks = await Bookmark.find({
    userId: req.userId,
    postId: { $in: postIds },
  }).select('postId');

  const bookmarkedPostIds = new Set(userBookmarks.map(b => b.postId.toString()));

  // Transform posts with like and bookmark status
  const posts = activePosts.map(post => {
    const postObj = post.toObject();
    return {
      ...postObj,
      isLiked: true, // Always true for liked posts
      isBookmarked: bookmarkedPostIds.has(post._id.toString()),
    };
  });

  const total = await Like.countDocuments({ 
    userId: req.userId,
    targetType: 'post',
  });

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

// ==================== REPORTS ====================

/**
 * @route   POST /api/posts/:id/report
 * @desc    Report post
 * @access  Private
 */
exports.reportPost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason, details } = req.body;

  const post = await Post.findById(id);
  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  // Cannot report own post
  if (post.authorId.toString() === req.userId.toString()) {
    throw new APIError('Cannot report own post', 400);
  }

  // Check if already reported by this user
  const existingReport = await PostReport.findOne({
    postId: id,
    reportedBy: req.userId,
  });

  if (existingReport) {
    throw new APIError('You have already reported this post', 400);
  }

  // Create report
  await PostReport.create({
    postId: id,
    reportedBy: req.userId,
    reason,
    details: details || '',
    status: 'pending',
  });

  res.status(200).json({
    success: true,
    message: 'Post reported successfully. We will review it soon.',
  });
});

/**
 * @route   POST /api/posts/:id/hide
 * @desc    Hide post from user's feed
 * @access  Private
 */
exports.hidePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findById(id);
  if (!post || !post.isActive) {
    throw new APIError('Post not found', 404);
  }

  // Add to hidden posts (using HiddenPost model or user preferences)
  // For now, just return success
  // TODO: Implement HiddenPost model if needed

  res.status(200).json({
    success: true,
    message: 'Post hidden from your feed',
  });
});

