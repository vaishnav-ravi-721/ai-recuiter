const http = require('http');

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/gemini/upload-recording/123',
  method: 'POST',
  headers: {
    'Content-Type': 'audio/webm'
  }
}, (res) => {
  console.log(res.statusCode);
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => console.log(data));
});
req.write(Buffer.from('test'));
req.end();
