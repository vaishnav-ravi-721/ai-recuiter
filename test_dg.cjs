const WebSocket = require('ws');
const token = 'ba9c50a67318b439c6c9be717f8b2f4c7ebedb54';
const ws = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true', ['token', token]);

ws.on('open', () => {
  console.log('Connected');
  ws.send(Buffer.alloc(1024)); // send empty audio
});
ws.on('error', (err) => console.error('Error:', err));
ws.on('close', (code, reason) => console.log('Closed:', code, reason.toString()));
