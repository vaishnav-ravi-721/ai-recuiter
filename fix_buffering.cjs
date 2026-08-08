const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "let dgSocket = null;",
  "let dgSocket = null;\n      let dgBuffer = [];"
);

code = code.replace(
  "dgSocket.on('open', () => {",
  `dgSocket.on('open', () => {
            if (dgBuffer.length > 0) {
              dgBuffer.forEach(c => dgSocket.send(c));
              dgBuffer = [];
            }`
);

code = code.replace(
  "socket.on('audio-chunk', (chunk) => {\n        // console.log('Received chunk of size', chunk.byteLength || chunk.length);\n        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {\n          dgSocket.send(chunk);\n        }\n      });",
  `socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        } else if (dgSocket && dgSocket.readyState === WebSocket.CONNECTING) {
          dgBuffer.push(chunk);
        }
      });`
);

fs.writeFileSync('server/index.ts', code);
console.log('Fixed buffering');
