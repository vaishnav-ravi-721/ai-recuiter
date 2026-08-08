const { createClient } = require('@deepgram/sdk');
const https = require('https');
const options = {
  hostname: 'api.deepgram.com',
  port: 443,
  path: '/v1/listen?model=nova-3&language=hi-Latn',
  method: 'GET',
  headers: {
    'Authorization': 'Token 17c1c9242979bce43517ef4b13f35e19faf7516e'
  }
};
const req = https.request(options, (res) => {
  console.log('statusCode:', res.statusCode);
  res.on('data', (d) => {
    process.stdout.write(d);
  });
});
req.on('error', (e) => {
  console.error(e);
});
req.end();
