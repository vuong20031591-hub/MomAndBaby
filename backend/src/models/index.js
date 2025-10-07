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
};

