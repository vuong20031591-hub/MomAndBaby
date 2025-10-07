/**
 * Notifications Routes
 * Notification management endpoints
 */

const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate, validateQuery, validateParams, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const getNotificationsQuerySchema = Joi.object({
  page: schemas.page,
  limit: schemas.limit,
  isRead: Joi.boolean().optional(),
});

const notificationIdParamsSchema = Joi.object({
  id: schemas.objectId,
});

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', validateQuery(getNotificationsQuerySchema), notificationController.getNotifications);

router.put('/read-all', notificationController.markAllAsRead);

router.put('/:id/read', validateParams(notificationIdParamsSchema), notificationController.markAsRead);

router.delete('/:id', validateParams(notificationIdParamsSchema), notificationController.deleteNotification);

module.exports = router;

