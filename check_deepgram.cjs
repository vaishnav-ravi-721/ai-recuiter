const WebSocket = require('ws');
require('dotenv').config();

const apiKey = process.env.DEEPGRAM_API_KEY;
console.log('Testing with API key:', apiKey);

const ws = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true', {
  headers: {
    Authorization: `Token ${apiKey}`
  }
});

ws.on('open', () => {
  console.log('Connected to Deepgram');
  ws.close();
});

ws.on('unexpected-response', (req, res) => {
  console.log('Unexpected response from Deepgram:', res.statusCode);
});

ws.on('error', (err) => {
  console.error('Deepgram Error:', err.message);
});

ws.on('close', (code, reason) => {
  console.log('Deepgram closed with code', code, reason.toString());
});
