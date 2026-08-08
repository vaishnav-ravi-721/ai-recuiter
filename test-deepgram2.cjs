const https = require('https');
const options = {
  hostname: 'api.deepgram.com',
  port: 443,
  path: '/v1/listen?model=nova-3&language=multi',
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
  console.log('multi statusCode:', res.statusCode);
});
req.end();

const options2 = {
  ...options,
  path: '/v1/listen?model=nova-3&language=hi-Latn'
};
const req2 = https.request(options2, (res) => {
  console.log('hi-Latn statusCode:', res.statusCode);
});
req2.end();

const options3 = {
  ...options,
  path: '/v1/listen?model=nova-3&language=hi'
};
const req3 = https.request(options3, (res) => {
  console.log('hi statusCode:', res.statusCode);
});
req3.end();

