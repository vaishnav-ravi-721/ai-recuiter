const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "dgSocket.onopen = () => {",
  `dgSocket.onopen = () => {
    setInterval(() => {
      if (dgSocket.readyState === WebSocket.OPEN) {
        dgSocket.send(JSON.stringify({ type: 'KeepAlive' }));
      }
    }, 5000);`
);

code = code.replace(
  "const options = MediaRecorder.isTypeSupported('audio/webm') ? { mimeType: 'audio/webm' } : undefined;",
  "const options = undefined; // MediaRecorder.isTypeSupported('audio/webm') ? { mimeType: 'audio/webm' } : undefined;"
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Added keepalive and removed mimeType constraint');
