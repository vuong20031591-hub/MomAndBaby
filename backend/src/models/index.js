/**
 * Models Index
 * Export tất cả models
 */

const User = require('./User');
const OTPSession = require('./OTPSession');
const Relationship = require('./Relationship');
const RefreshToken = require('./RefreshToken');
const Post = require('./Post');
const Comment = require('./Comment');
const Like = require('./Like');
const Share = require('./Share');
const Bookmark = require('./Bookmark');
const PostView = require('./PostView');
const Notification = require('./Notification');
const PostReport = require('./PostReport');
const ChatConversation = require('./ChatConversation');
const ChatMessage = require('./ChatMessage');
const HandbookCategory = require('./HandbookCategory');
const HandbookArticle = require('./HandbookArticle');
const HandbookComment = require('./HandbookComment');
const HandbookShare = require('./HandbookShare');
const Setting = require('./Setting');

module.exports = {
  User,
  OTPSession,
  Relationship,
  RefreshToken,
  Post,
  Comment,
  Like,
  Share,
  Bookmark,
  PostView,
  Notification,
  PostReport,
  ChatConversation,
  ChatMessage,
  HandbookCategory,
  HandbookArticle,
  HandbookComment,
  HandbookShare,
  Setting,
};

