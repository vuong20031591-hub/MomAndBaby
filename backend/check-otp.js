/**
 * Check recent OTP sessions
 */

require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log('Connected to MongoDB');
  
  const OTPSession = require('./src/models/OTPSession');
  const sessions = await OTPSession.find().sort({ createdAt: -1 }).limit(5);
  
  console.log('\n=== RECENT OTP SESSIONS ===\n');
  
  sessions.forEach((s, i) => {
    console.log(`${i + 1}. Phone: ${s.phone}`);
    console.log(`   OTP: ${s.otp}`);
    console.log(`   Purpose: ${s.purpose}`);
    console.log(`   Created: ${s.createdAt}`);
    console.log(`   Expires: ${s.expiresAt}`);
    console.log(`   Used: ${s.isUsed}`);
    console.log(`   Attempts: ${s.attempts}`);
    console.log('');
  });
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

