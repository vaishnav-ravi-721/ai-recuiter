const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  `socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        } else if (dgSocket && dgSocket.readyState === WebSocket.CONNECTING) {
          dgBuffer.push(chunk);
        }
      });`,
  `socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        } else {
          dgBuffer.push(chunk);
        }
      });`
);

fs.writeFileSync('server/index.ts', code);
console.log('Fixed buffer logic');
