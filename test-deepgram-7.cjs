const https = require('https');
const options = {
  hostname: 'api.deepgram.com',
  port: 443,
  path: '/v1/listen?model=nova-3&language=en-IN',
  method: 'GET',
  headers: {
    'Authorization': 'Token 17c1c9242979bce43517ef4b13f35e19faf7516e',
    'Connection': 'Upgrade',
    'Upgrade': 'websocket',
    'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==',
    'Sec-WebSocket-Version': '13'
  }
};
const req = https.request(options, (res) => {
  console.log('en-IN statusCode:', res.statusCode);
});
req.on('upgrade', (res, socket, head) => {
  console.log('en-IN upgraded correctly');
  socket.destroy();
});
req.end();
