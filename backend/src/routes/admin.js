/**
 * Admin Routes
 * API endpoints cho admin panel
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middlewares/auth');
const { requireAdmin } = require('../middlewares/adminAuth');

// Apply authentication và admin check cho tất cả routes
router.use(authenticate);
router.use(requireAdmin);

// ==================== DASHBOARD ====================
router.get('/dashboard/stats', adminController.getDashboardStats);

// ==================== USERS MANAGEMENT ====================
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.put('/users/:id/deactivate', adminController.deactivateUser);
router.put('/users/:id/activate', adminController.activateUser);
router.delete('/users/:id', adminController.deleteUser);

// ==================== POSTS MANAGEMENT ====================
router.get('/posts', adminController.getAllPosts);
router.get('/posts/:id', adminController.getPostById);
router.delete('/posts/:id', adminController.deletePost);
router.put('/posts/:id/hide', adminController.hidePost);

// ==================== REPORTS MANAGEMENT ====================
router.get('/reports', adminController.getAllReports);
router.get('/reports/:id', adminController.getReportById);
router.put('/reports/:id/status', adminController.updateReportStatus);
router.put('/reports/:id/dismiss', adminController.dismissReport);

// ==================== HANDBOOK MANAGEMENT ====================
router.get('/handbook/categories', adminController.getHandbookCategories);
router.post('/handbook/categories', adminController.createHandbookCategory);
router.put('/handbook/categories/:id', adminController.updateHandbookCategory);
router.delete('/handbook/categories/:id', adminController.deleteHandbookCategory);

router.get('/handbook/articles', adminController.getHandbookArticles);
router.post('/handbook/articles', adminController.createHandbookArticle);
router.put('/handbook/articles/:id', adminController.updateHandbookArticle);
router.put('/handbook/articles/:id/publish', adminController.publishHandbookArticle);
router.put('/handbook/articles/:id/unpublish', adminController.unpublishHandbookArticle);
router.delete('/handbook/articles/:id', adminController.deleteHandbookArticle);

// AI Generate
router.post('/handbook/generate', adminController.generateHandbookArticle);
router.post('/handbook/generate-image', adminController.generateArticleImage);

// ==================== SETTINGS MANAGEMENT ====================
router.get('/settings', adminController.getAllSettings);
router.get('/settings/:key', adminController.getSettingByKey);
router.put('/settings/:key', adminController.updateSetting);
router.delete('/settings/:key', adminController.deleteSetting);

module.exports = router;
