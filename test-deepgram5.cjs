const https = require('https');
const options = {
  hostname: 'api.deepgram.com',
  port: 443,
  path: '/v1/listen?model=nova-3&language=hi',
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
  console.log('hi statusCode:', res.statusCode);
  res.on('data', d => console.log('hi data:', d.toString()));
});
req.on('upgrade', (res, socket, head) => {
  console.log('hi upgraded');
  socket.destroy();
});
req.end();
