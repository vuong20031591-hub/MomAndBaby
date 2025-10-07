/**
 * SMS Service
 * TextBee SMS API integration for OTP (Self-hosted SMS Gateway)
 */

const axios = require('axios');
const crypto = require('crypto');
const { OTPSession } = require('../models');

class SMSService {
  constructor() {
    // Initialize TextBee client
    const apiUrl = process.env.TEXTBEE_API_URL;
    const apiKey = process.env.TEXTBEE_API_KEY;
    const deviceId = process.env.TEXTBEE_DEVICE_ID;

    if (apiUrl && apiKey && deviceId) {
      this.apiUrl = apiUrl;
      this.apiKey = apiKey;
      this.deviceId = deviceId;
      this.isConfigured = true;
      console.log('TextBee SMS Gateway configured');
    } else {
      console.warn('TextBee not configured. SMS will be logged to console.');
      this.isConfigured = false;
    }
  }

  /**
   * Generate 6-digit OTP (secure random, avoid predictable patterns)
   * @returns {String} 6-digit OTP
   */
  generateOTP() {
    let otp;
    const weakPatterns = [
      '123456', '654321', '111111', '222222', '333333', '444444', '555555', '666666', '777777', '888888', '999999', '000000',
      '012345', '123450', '234567', '345678', '456789', '567890',
    ];

    do {
      otp = crypto.randomInt(100000, 999999).toString();
    } while (weakPatterns.includes(otp));

    return otp;
  }

  /**
   * Format phone number for Vietnam
   * @param {String} phone - Phone number (0xxx or +84xxx)
   * @returns {String} Formatted phone (+84xxx)
   */
  formatPhone(phone) {
    // Remove spaces and dashes
    phone = phone.replace(/[\s-]/g, '');

    // Convert 0xxx to +84xxx
    if (phone.startsWith('0')) {
      return `+84${phone.substring(1)}`;
    }

    // Add + if missing
    if (!phone.startsWith('+')) {
      return `+${phone}`;
    }

    return phone;
  }

  /**
   * Send OTP via SMS using TextBee
   * @param {String} phone - Phone number
   * @param {String} otp - OTP code
   * @returns {Promise<Object>} SMS result
   */
  async sendOTP(phone, otp) {
    // Clear, minimal message template
    const message = `Ma xac thuc Aubook: ${otp}. Hieu luc 60s. Vui lòng khong chia se ma OTP cho ai khac.`;
    const formattedPhone = this.formatPhone(phone);

    if (this.isConfigured) {
      try {
        // TextBee API endpoint
        const url = `${this.apiUrl}/gateway/devices/${this.deviceId}/send-sms`;

        // Send SMS via TextBee
        const response = await axios.post(
          url,
          {
            recipients: [formattedPhone],
            message: message,
          },
          {
            headers: {
              'x-api-key': this.apiKey,
              'Content-Type': 'application/json',
            },
          }
        );

        console.log(`SMS sent to ${phone} via TextBee`);
        return {
          success: true,
          messageId: response.data.id || 'textbee_message',
          status: 'sent',
        };
      } catch (error) {
        console.error('TextBee error:', error.response?.data || error.message);
        throw new Error(
          `Failed to send SMS: ${error.response?.data?.message || error.message}`
        );
      }
    } else {
      // Development mode - log to console
      console.log('[DEV MODE] SMS to', phone);
      console.log('Message:', message);
      console.log('OTP:', otp);
      return {
        success: true,
        messageId: 'dev_mode',
        status: 'sent',
      };
    }
  }

  /**
   * Create OTP session and send SMS
   * @param {String} phone - Phone number
   * @param {String} purpose - Purpose (register, login, reset_password)
   * @param {String} ipAddress - IP address (optional)
   * @param {String} deviceId - Device ID (optional)
   * @returns {Promise<Object>} Session info
   */
  async createAndSendOTP(phone, purpose = 'register', ipAddress = null, deviceId = null) {
    // Check rate limiting (max 3 OTP per 15 minutes)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentSessions = await OTPSession.countDocuments({
      phone,
      createdAt: { $gte: fifteenMinutesAgo },
    });

    if (recentSessions >= 3) {
      throw new Error('Too many OTP requests. Please try again in 15 minutes.');
    }

    // Check cooldown (60 seconds between requests)
    const lastSession = await OTPSession.findOne({ phone })
      .sort({ createdAt: -1 })
      .limit(1);

    if (lastSession) {
      const timeSinceLastOTP = Date.now() - lastSession.createdAt.getTime();
      const cooldownTime = 60 * 1000; // 60 seconds

      if (timeSinceLastOTP < cooldownTime) {
        const remainingTime = Math.ceil((cooldownTime - timeSinceLastOTP) / 1000);
        throw new Error(`Please wait ${remainingTime} seconds before requesting a new OTP.`);
      }
    }

    // Check IP rate limiting (max 5 OTP per hour per IP)
    if (ipAddress) {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const ipSessions = await OTPSession.countDocuments({
        ipAddress,
        createdAt: { $gte: oneHourAgo },
      });

      if (ipSessions >= 5) {
        throw new Error('Too many OTP requests from this IP. Please try again later.');
      }
    }

    // Generate OTP
    const otp = this.generateOTP();

    // Log OTP for development (REMOVE IN PRODUCTION)
    console.log(`[DEV] OTP for ${phone}: ${otp}`);

    // Send SMS first
    await this.sendOTP(phone, otp);

    // Only create session if SMS sent successfully
    const session = await OTPSession.createSession(phone, otp, purpose, ipAddress, deviceId);

    return {
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
      phone,
    };
  }

  /**
   * Verify OTP
   * @param {String} sessionId - Session ID
   * @param {String} otp - OTP code
   * @returns {Promise<Object>} Verification result
   */
  async verifyOTP(sessionId, otp) {
    // Find session
    const session = await OTPSession.findOne({ sessionId });

    if (!session) {
      throw new Error('Invalid session ID');
    }

    // Check if session is locked
    if (session.isSessionLocked()) {
      const remainingTime = Math.ceil((session.lockedUntil - Date.now()) / 60000);
      throw new Error(`Account locked. Please try again in ${remainingTime} minutes.`);
    }

    // Check if already used
    if (session.isUsed) {
      throw new Error('OTP already used');
    }

    // Check if expired
    if (session.isExpired()) {
      throw new Error('OTP expired. Please request a new one.');
    }

    // Increment attempts
    session.attempts += 1;
    session.lastAttemptAt = new Date();

    // Verify OTP
    const isValid = session.verifyOTP(otp);

    if (!isValid) {
      // Check if max attempts reached after this failed attempt
      if (session.isMaxAttemptsReached()) {
        session.lockSession();
        await session.save();
        throw new Error('Maximum verification attempts reached. Account locked for 30 minutes.');
      }

      await session.save();
      const remainingAttempts = 5 - session.attempts;
      throw new Error(`Invalid OTP. ${remainingAttempts} attempts remaining.`);
    }

    // Mark as used
    session.isUsed = true;
    await session.save();

    return {
      success: true,
      phone: session.phone,
      purpose: session.purpose,
    };
  }

  /**
   * Resend OTP
   * @param {String} sessionId - Session ID (optional if expired)
   * @param {String} phone - Phone number (required if session expired)
   * @param {String} purpose - Purpose (required if session expired)
   * @returns {Promise<Object>} New session info
   */
  async resendOTP(sessionId, phone = null, purpose = null) {
    // Find old session (may be expired and deleted by TTL)
    let oldSession = await OTPSession.findOne({ sessionId });

    if (!oldSession) {
      // Session expired and deleted by TTL
      // Use phone and purpose from parameters
      if (!phone || !purpose) {
        throw new Error('Session expired. Please request a new OTP from signup screen.');
      }

      // Create new session with provided phone and purpose
      return await this.createAndSendOTP(phone, purpose);
    }

    // Create new OTP session with old session data
    return await this.createAndSendOTP(oldSession.phone, oldSession.purpose);
  }
}

module.exports = new SMSService();

