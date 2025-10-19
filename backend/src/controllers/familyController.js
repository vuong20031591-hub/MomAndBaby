/**
 * Family Controller
 * Handle family linking endpoints
 */

const { User, Relationship, Notification } = require('../models');
const { asyncHandler, APIError } = require('../middlewares/errorHandler');

/**
 * @route   POST /api/family/search-mother
 * @desc    Search for mother by phone number
 * @access  Private (family only)
 */
exports.searchMother = asyncHandler(async (req, res) => {
  const { phone } = req.body;

  console.log('[SearchMother] ========== SEARCH MOTHER ==========');
  console.log('[SearchMother] Searching for mother with phone:', phone);
  console.log('[SearchMother] Phone type:', typeof phone);
  console.log('[SearchMother] Phone length:', phone?.length);

  // Debug: Find all users with this phone (ignore role and isActive)
  const allUsersWithPhone = await User.find({ phone });
  console.log('[SearchMother] All users with this phone:', allUsersWithPhone.map(u => ({
    id: u._id,
    phone: u.phone,
    role: u.role,
    isActive: u.isActive,
    name: u.name,
  })));

  // Debug: Find all pregnant users
  const allPregnantUsers = await User.find({ role: 'pregnant' });
  console.log('[SearchMother] All pregnant users:', allPregnantUsers.map(u => ({
    id: u._id,
    phone: u.phone,
    role: u.role,
    isActive: u.isActive,
    name: u.name,
  })));

  // Find mother
  const mother = await User.findOne({ phone, role: 'pregnant', isActive: true });

  if (!mother) {
    console.log('[SearchMother] Mother not found with query:', { phone, role: 'pregnant', isActive: true });
    throw new APIError('Không tìm thấy tài khoản mẹ bầu với số điện thoại này', 404);
  }

  console.log('[SearchMother] Mother found:', {
    id: mother._id,
    name: mother.name,
    phone: mother.phone,
  });

  res.status(200).json({
    success: true,
    message: 'Tìm thấy tài khoản mẹ bầu',
    data: {
      mother: {
        id: mother._id,
        name: mother.name,
        avatar: mother.avatar,
        phone: mother.phone,
      },
    },
  });
});

/**
 * @route   POST /api/family/send-request
 * @desc    Send family linking request
 * @access  Private (family only)
 */
exports.sendRequest = asyncHandler(async (req, res) => {
  const { motherId, relationType } = req.body;

  // Check if mother exists
  const mother = await User.findById(motherId);
  if (!mother || mother.role !== 'pregnant') {
    throw new APIError('Mother not found', 404);
  }

  // Check if relationship already exists
  const existingRelationship = await Relationship.findOne({
    motherId,
    familyId: req.userId,
  });

  if (existingRelationship) {
    throw new APIError('Relationship request already exists', 400);
  }

  // Create relationship
  const relationship = await Relationship.create({
    motherId,
    familyId: req.userId,
    relationType,
    status: 'pending',
  });

  // Create notification for mother
  await Notification.create({
    recipientId: motherId,
    senderId: req.userId,
    type: 'family_request',
    targetType: 'relationship',
    targetId: relationship._id,
    content: `${req.user.name} sent you a family linking request`,
  });

  res.status(201).json({
    success: true,
    message: 'Family linking request sent successfully',
    data: {
      relationship,
    },
  });
});

/**
 * @route   GET /api/family/request-status/:id
 * @desc    Get family request status
 * @access  Private
 */
exports.getRequestStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const relationship = await Relationship.findById(id)
    .populate('motherId', 'name avatar phone')
    .populate('familyId', 'name avatar phone');

  if (!relationship) {
    throw new APIError('Relationship not found', 404);
  }

  // Check if user is part of this relationship
  if (
    relationship.motherId._id.toString() !== req.userId.toString() &&
    relationship.familyId._id.toString() !== req.userId.toString()
  ) {
    throw new APIError('Unauthorized', 403);
  }

  res.status(200).json({
    success: true,
    data: {
      relationship,
    },
  });
});

/**
 * @route   POST /api/family/respond-request
 * @desc    Respond to family linking request (accept/reject)
 * @access  Private (pregnant only)
 */
exports.respondRequest = asyncHandler(async (req, res) => {
  const { relationshipId, status } = req.body;

  // Find relationship
  const relationship = await Relationship.findById(relationshipId);

  if (!relationship) {
    throw new APIError('Relationship not found', 404);
  }

  // Check if user is the mother
  if (relationship.motherId.toString() !== req.userId.toString()) {
    throw new APIError('Only mother can respond to request', 403);
  }

  // Check if already responded
  if (relationship.status !== 'pending') {
    throw new APIError('Request already responded', 400);
  }

  // Update status
  relationship.status = status;
  relationship.respondedAt = new Date();
  await relationship.save();

  // Update the original notification (mother's notification)
  await Notification.findOneAndUpdate(
    {
      recipientId: req.userId,
      targetId: relationship._id,
      type: 'family_request',
    },
    {
      type: status === 'accepted' ? 'family_accepted' : 'family_rejected',
      isRead: true,
    }
  );

  // Create notification for family member
  const notificationType = status === 'accepted' ? 'family_accepted' : 'family_rejected';
  await Notification.create({
    recipientId: relationship.familyId,
    senderId: req.userId,
    type: notificationType,
    targetType: 'relationship',
    targetId: relationship._id,
    content: `${req.user.name} ${status === 'accepted' ? 'accepted' : 'rejected'} your family linking request`,
  });

  res.status(200).json({
    success: true,
    message: `Request ${status} successfully`,
    data: {
      relationship,
    },
  });
});

/**
 * @route   GET /api/family/relationships
 * @desc    Get all relationships
 * @access  Private
 */
exports.getRelationships = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);

  let relationships;

  if (user.role === 'pregnant') {
    // Get family members
    relationships = await Relationship.find({
      motherId: req.userId,
      status: 'accepted',
    }).populate('familyId', 'name avatar phone');
  } else {
    // Get mothers
    relationships = await Relationship.find({
      familyId: req.userId,
      status: 'accepted',
    }).populate('motherId', 'name avatar phone pregnancyInfo');
  }

  res.status(200).json({
    success: true,
    data: {
      relationships,
      count: relationships.length,
    },
  });
});

