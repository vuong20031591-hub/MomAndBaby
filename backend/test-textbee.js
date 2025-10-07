/**
 * Test TextBee SMS
 * Gửi SMS test đến số điện thoại
 */

require('dotenv').config();
const axios = require('axios');

const apiUrl = process.env.TEXTBEE_API_URL;
const apiKey = process.env.TEXTBEE_API_KEY;
const deviceId = process.env.TEXTBEE_DEVICE_ID;

// Số điện thoại nhận
const toPhone = '+84348735890';
const message = 'Test SMS from Aubook API via TextBee. Your OTP code is: 123456';

console.log('========================================');
console.log('TEXTBEE SMS TEST');
console.log('========================================');
console.log('API URL:', apiUrl);
console.log('Device ID:', deviceId);
console.log('To:', toPhone);
console.log('');

// Gửi SMS
const url = `${apiUrl}/gateway/devices/${deviceId}/send-sms`;

axios
  .post(
    url,
    {
      recipients: [toPhone],
      message: message,
    },
    {
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    }
  )
  .then((response) => {
    console.log('SUCCESS!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    console.log('');
    console.log('SMS sent successfully via TextBee!');
    console.log('========================================');
  })
  .catch((error) => {
    console.error('ERROR!');
    console.error('Message:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('');
    console.error('Failed to send SMS');
    console.error('========================================');
  });
