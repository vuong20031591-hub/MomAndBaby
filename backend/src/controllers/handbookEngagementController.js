/**
 * Handbook Engagement Controller
 * Handle likes, comments, shares for handbook articles
 */

const { HandbookArticle, HandbookComment, Like, HandbookShare, Notification } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

// ==================== LIKES ====================

/**
 * @route   POST /api/handbook/articles/:articleId/like
 * @desc    Like an article
 * @access  Private
 */
exports.likeArticle = asyncHandler(async (req, res) => {
  const { articleId } = req.params;

  // Check if article exists
  const article = await HandbookArticle.findOne({ articleId, isPublished: true });
  if (!article) {
    throw new APIError('Article not found', 404);
  }

  // Check if already liked (use article._id instead of articleId)
  const existingLike = await Like.findOne({
    userId: req.userId,
    targetType: 'article',
    targetId: article._id,
  });

  if (existingLike) {
    throw new APIError('Article already liked', 400);
  }

  // Create like (use article._id instead of articleId)
  await Like.create({
    userId: req.userId,
    targetType: 'article',
    targetId: article._id,
  });

  // Increment likes count
  article.engagement.likesCount += 1;
  article.likes += 1; // Legacy field
  await article.save();

  // Create notification (only if article has author)
  if (article.authorId && article.authorId.toString() !== req.userId.toString()) {
    await Notification.create({
      recipientId: article.authorId,
      senderId: req.userId,
      type: 'like',
      targetType: 'handbookArticle',
      targetId: article.articleId,
      content: `${req.user.name} liked your article`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Article liked successfully',
    data: {
      likesCount: article.engagement.likesCount,
    },
  });
});

/**
 * @route   DELETE /api/handbook/articles/:articleId/like
 * @desc    Unlike an article
 * @access  Private
 */
exports.unlikeArticle = asyncHandler(async (req, res) => {
  const { articleId } = req.params;

  // Find article first to get _id
  const article = await HandbookArticle.findOne({ articleId, isPublished: true });
  if (!article) {
    throw new APIError('Article not found', 404);
  }

  // Delete like (use article._id instead of articleId)
  const result = await Like.deleteOne({
    userId: req.userId,
    targetType: 'article',
    targetId: article._id,
  });

  if (result.deletedCount === 0) {
    throw new APIError('Like not found', 404);
  }

  // Decrement likes count
  article.engagement.likesCount = Math.max(0, article.engagement.likesCount - 1);
  article.likes = Math.max(0, article.likes - 1); // Legacy field
  await article.save();

  res.status(200).json({
    success: true,
    message: 'Article unliked successfully',
  });
});

// ==================== COMMENTS ====================

/**
 * @route   POST /api/handbook/articles/:articleId/comments
 * @desc    Add comment to article
 * @access  Private
 */
exports.addComment = asyncHandler(async (req, res) => {
  const { articleId } = req.params;
  const { content, parentCommentId, replyToUserId } = req.body;

  // Check if article exists
  const article = await HandbookArticle.findOne({ articleId, isPublished: true });
  if (!article) {
    throw new APIError('Article not found', 404);
  }

  if (!article.allowComments) {
    throw new APIError('Comments are disabled for this article', 403);
  }

  // Create comment
  const comment = await HandbookComment.create({
    articleId,
    authorId: req.userId,
    content,
    parentCommentId: parentCommentId || null,
    replyToUserId: replyToUserId || null,
  });

  // Increment comments count
  article.engagement.commentsCount += 1;
  article.comments += 1; // Legacy field
  await article.save();

  // Increment replies count if it's a reply
  if (parentCommentId) {
    await HandbookComment.findByIdAndUpdate(parentCommentId, {
      $inc: { repliesCount: 1 },
    });

    // Create notification for reply
    const parentComment = await HandbookComment.findById(parentCommentId);
    if (parentComment && parentComment.authorId.toString() !== req.userId.toString()) {
      await Notification.create({
        recipientId: parentComment.authorId,
        senderId: req.userId,
        type: 'comment',
        targetType: 'handbookComment',
        targetId: parentCommentId,
        content: `${req.user.name} replied to your comment`,
      });
    }
  } else {
    // Create notification for comment on article (only if article has author)
    if (article.authorId && article.authorId.toString() !== req.userId.toString()) {
      await Notification.create({
        recipientId: article.authorId,
        senderId: req.userId,
        type: 'comment',
        targetType: 'handbookArticle',
        targetId: article.articleId,
        content: `${req.user.name} commented on your article`,
      });
    }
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
 * @route   GET /api/handbook/articles/:articleId/comments
 * @desc    Get article comments
 * @access  Public
 */
exports.getComments = asyncHandler(async (req, res) => {
  const { articleId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  // Check if article exists
  const article = await HandbookArticle.findOne({ articleId, isPublished: true });
  if (!article) {
    throw new APIError('Article not found', 404);
  }

  // Get top-level comments (no parent)
  const comments = await HandbookComment.find({
    articleId,
    parentCommentId: null,
    isActive: true,
  })
    .populate('authorId', 'name avatar role')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  // Get total count
  const total = await HandbookComment.countDocuments({
    articleId,
    parentCommentId: null,
    isActive: true,
  });

  // Load replies for each comment (Facebook style - auto load replies)
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await HandbookComment.find({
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

  // Check if user liked each comment and reply, and map authorId to author
  let commentsWithLikeStatus = commentsWithReplies.map((comment) => ({
    ...comment,
    author: comment.authorId, // Map authorId to author
    isLiked: false,
  }));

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
      targetType: 'handbookComment',
      targetId: { $in: allCommentIds },
    });

    const likedCommentIds = new Set(userLikes.map((like) => like.targetId.toString()));

    commentsWithLikeStatus = commentsWithReplies.map((comment) => ({
      ...comment,
      author: comment.authorId, // Map authorId to author
      isLiked: likedCommentIds.has(comment._id.toString()),
      replies: comment.replies ? comment.replies.map(reply => ({
        ...reply,
        author: reply.authorId, // Map authorId to author for replies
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
 * @route   PUT /api/handbook/comments/:id
 * @desc    Edit comment
 * @access  Private
 */
exports.editComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  const comment = await HandbookComment.findById(id);
  if (!comment || !comment.isActive) {
    throw new APIError('Comment not found', 404);
  }

  // Check ownership
  if (comment.authorId.toString() !== req.userId.toString()) {
    throw new APIError('Not authorized to edit this comment', 403);
  }

  comment.content = content;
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
 * @route   DELETE /api/handbook/comments/:id
 * @desc    Delete comment
 * @access  Private
 */
exports.deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const comment = await HandbookComment.findById(id);
  if (!comment || !comment.isActive) {
    throw new APIError('Comment not found', 404);
  }

  // Check ownership
  if (comment.authorId.toString() !== req.userId.toString()) {
    throw new APIError('Not authorized to delete this comment', 403);
  }

  // Soft delete
  comment.isActive = false;
  await comment.save();

  // Decrement article comments count
  await HandbookArticle.findOneAndUpdate(
    { articleId: comment.articleId },
    {
      $inc: {
        'engagement.commentsCount': -1,
        comments: -1, // Legacy field
      },
    }
  );

  // Decrement parent comment replies count if it's a reply
  if (comment.parentCommentId) {
    await HandbookComment.findByIdAndUpdate(comment.parentCommentId, {
      $inc: { repliesCount: -1 },
    });
  }

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully',
  });
});

/**
 * @route   GET /api/handbook/comments/:id/replies
 * @desc    Get comment replies
 * @access  Public
 */
exports.getCommentReplies = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 20 } = req.query;

  // Get replies
  const replies = await HandbookComment.find({
    parentCommentId: id,
    isActive: true,
  })
    .populate('authorId', 'name avatar role')
    .sort({ createdAt: 1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  // Get total count
  const total = await HandbookComment.countDocuments({
    parentCommentId: id,
    isActive: true,
  });

  // Check if user liked each reply and map authorId to author
  let repliesWithLikeStatus = replies.map((reply) => {
    const replyObj = reply.toObject();
    return {
      ...replyObj,
      author: replyObj.authorId, // Map authorId to author
      isLiked: false,
    };
  });

  if (req.userId) {
    const replyIds = replies.map((r) => r._id);
    const userLikes = await Like.find({
      userId: req.userId,
      targetType: 'handbookComment',
      targetId: { $in: replyIds },
    });

    const likedReplyIds = new Set(userLikes.map((like) => like.targetId.toString()));

    repliesWithLikeStatus = repliesWithLikeStatus.map((reply) => ({
      ...reply,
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
 * @route   POST /api/handbook/comments/:id/like
 * @desc    Like a comment
 * @access  Private
 */
exports.likeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if comment exists
  const comment = await HandbookComment.findById(id);
  if (!comment || !comment.isActive) {
    throw new APIError('Comment not found', 404);
  }

  // Check if already liked
  const existingLike = await Like.findOne({
    userId: req.userId,
    targetType: 'handbookComment',
    targetId: id,
  });

  if (existingLike) {
    throw new APIError('Comment already liked', 400);
  }

  // Create like
  await Like.create({
    userId: req.userId,
    targetType: 'handbookComment',
    targetId: id,
  });

  // Increment likes count
  comment.likesCount += 1;
  await comment.save();

  // Create notification
  if (comment.authorId && comment.authorId.toString() !== req.userId.toString()) {
    await Notification.create({
      recipientId: comment.authorId,
      senderId: req.userId,
      type: 'like',
      targetType: 'handbookComment',
      targetId: comment.articleId,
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
 * @route   DELETE /api/handbook/comments/:id/like
 * @desc    Unlike a comment
 * @access  Private
 */
exports.unlikeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Delete like
  const result = await Like.deleteOne({
    userId: req.userId,
    targetType: 'handbookComment',
    targetId: id,
  });

  if (result.deletedCount === 0) {
    throw new APIError('Like not found', 404);
  }

  // Decrement likes count
  await HandbookComment.findByIdAndUpdate(id, {
    $inc: { likesCount: -1 },
  });

  res.status(200).json({
    success: true,
    message: 'Comment unliked successfully',
  });
});

// ==================== SHARES ====================

/**
 * @route   POST /api/handbook/articles/:articleId/share
 * @desc    Share an article
 * @access  Private
 */
exports.shareArticle = asyncHandler(async (req, res) => {
  const { articleId } = req.params;
  const { shareType, quoteContent, platform } = req.body;

  // Check if article exists
  const article = await HandbookArticle.findOne({ articleId, isPublished: true });
  if (!article) {
    throw new APIError('Article not found', 404);
  }

  // Create share
  await HandbookShare.create({
    userId: req.userId,
    articleId,
    shareType: shareType || 'repost',
    quoteContent: quoteContent || null,
    platform: platform || null,
  });

  // Increment shares count
  article.engagement.sharesCount += 1;
  await article.save();

  res.status(200).json({
    success: true,
    message: 'Article shared successfully',
    data: {
      sharesCount: article.engagement.sharesCount,
    },
  });
});

