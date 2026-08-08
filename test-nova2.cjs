const https = require('https');
const options2 = {
  hostname: 'api.deepgram.com',
  port: 443,
  path: '/v1/listen?model=nova-2&language=hi-Latn',
  method: 'GET',
  headers: {
    'Authorization': 'Token 17c1c9242979bce43517ef4b13f35e19faf7516e',
    'Connection': 'Upgrade',
    'Upgrade': 'websocket',
    'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==',
    'Sec-WebSocket-Version': '13'
  }
};
const req2 = https.request(options2, (res) => {
  console.log('hi-Latn statusCode:', res.statusCode);
});
req2.on('upgrade', (res, socket, head) => {
  console.log('nova-2 hi-Latn upgraded');
  socket.destroy();
});
req2.end();
