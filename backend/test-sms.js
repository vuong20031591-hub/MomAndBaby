/**
 * Test Twilio SMS
 * Gửi SMS test đến số điện thoại
 */

require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = require('twilio')(accountSid, authToken);

// Số điện thoại nhận (format: +84...)
const toPhone = '+84348735890';

console.log('========================================');
console.log('TWILIO SMS TEST');
console.log('========================================');
console.log('From:', phoneNumber);
console.log('To:', toPhone);
console.log('');

// Gửi SMS
client.messages
  .create({
    body: 'Test SMS from Aubook API. Your OTP code is: 123456',
    from: phoneNumber,
    to: toPhone,
  })
  .then((message) => {
    console.log('SUCCESS!');
    console.log('Message SID:', message.sid);
    console.log('Status:', message.status);
    console.log('Date Created:', message.dateCreated);
    console.log('');
    console.log('SMS sent successfully!');
    console.log('========================================');
  })
  .catch((error) => {
    console.error('ERROR!');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    console.error('');
    console.error('Failed to send SMS');
    console.error('========================================');
  });

