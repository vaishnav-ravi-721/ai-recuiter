const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "dgSocket.on('message', (data) => {",
  "dgSocket.on('message', (data) => {\n            // console.log('Deepgram message:', data.toString());"
);

fs.writeFileSync('server/index.ts', code);
