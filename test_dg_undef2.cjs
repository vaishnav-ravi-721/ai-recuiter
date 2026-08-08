const WebSocket = require('ws');
const ws = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true', ['token', 'undefined']);
ws.on('error', (err) => console.log('Error:', err.message));
