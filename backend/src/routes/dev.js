/**
 * Development Routes
 * ONLY FOR DEVELOPMENT - Remove in production
 */

const express = require('express');
const router = express.Router();
const { OTPSession } = require('../models');

/**
 * @route   GET /api/dev/latest-otp/:phone
 * @desc    Get latest OTP for a phone number (DEV ONLY)
 * @access  Public (DEV ONLY)
 */
router.get('/latest-otp/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    
    // Find latest session
    const session = await OTPSession.findOne({ phone })
      .sort({ createdAt: -1 })
      .limit(1);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'No OTP session found for this phone number',
      });
    }
    
    res.json({
      success: true,
      data: {
        phone: session.phone,
        sessionId: session.sessionId,
        purpose: session.purpose,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
        isUsed: session.isUsed,
        attempts: session.attempts,
        // Note: OTP is hashed, cannot retrieve plain text
        message: 'OTP is hashed in database. Check SMS or backend logs.',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;

