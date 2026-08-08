const WebSocket = require('ws');
const dotenv = require('dotenv');
dotenv.config();

const ws = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-3', {
  headers: {
    Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`
  }
});
ws.on('open', () => {
  console.log('WS OPEN!');
  ws.close();
});
ws.on('error', (e) => console.log('WS ERROR:', e));
ws.on('close', (code, reason) => console.log('WS CLOSE:', code, reason.toString()));
