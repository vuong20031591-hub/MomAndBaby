/**
 * Family Routes
 * Family linking endpoints
 */

const express = require('express');
const router = express.Router();
const familyController = require('../controllers/familyController');
const { authenticate, authorize, validateBody, validateParams, schemas } = require('../middlewares');
const Joi = require('joi');

// Validation schemas
const searchMotherSchema = Joi.object({
  phone: schemas.phone,
});

const sendRequestSchema = Joi.object({
  motherId: schemas.objectId,
  relationType: Joi.string().valid('husband', 'parent', 'sibling', 'other').required(),
});

const respondRequestSchema = Joi.object({
  relationshipId: schemas.objectId,
  status: Joi.string().valid('accepted', 'rejected').required(),
});

const requestStatusParamsSchema = Joi.object({
  id: schemas.objectId,
});

// All routes require authentication
router.use(authenticate);

// Routes
router.post(
  '/search-mother',
  authorize('family'),
  validateBody(searchMotherSchema),
  familyController.searchMother
);

router.post(
  '/send-request',
  authorize('family'),
  validateBody(sendRequestSchema),
  familyController.sendRequest
);

router.get(
  '/request-status/:id',
  validateParams(requestStatusParamsSchema),
  familyController.getRequestStatus
);

router.post(
  '/respond-request',
  authorize('pregnant'),
  validateBody(respondRequestSchema),
  familyController.respondRequest
);

router.get('/relationships', familyController.getRelationships);

module.exports = router;

