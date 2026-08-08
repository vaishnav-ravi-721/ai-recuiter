const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

if (!code.includes("import WebSocket from 'ws';")) {
  code = code.replace("import { Server } from 'socket.io';", "import { Server } from 'socket.io';\nimport WebSocket from 'ws';");
}

code = code.replace(
  "socket.on('transcription', (text, speaker) => {\n        io.to(roomId).emit('transcription', text, speaker);\n      });",
  `socket.on('transcription', (text, speaker) => {
        io.to(roomId).emit('transcription', text, speaker);
      });

      let dgSocket = null;
      let dgRoomId = null;
      let dgUserId = null;
      let keepAliveInterval = null;

      socket.on('start-transcription', (rId, uId) => {
        dgRoomId = rId;
        dgUserId = uId;
        
        if (dgSocket) return;

        const apiKey = process.env.DEEPGRAM_API_KEY;
        if (!apiKey) {
          console.error('DEEPGRAM_API_KEY is not set');
          return;
        }

        try {
          dgSocket = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true&keepalive=true', {
            headers: {
              Authorization: \`Token \${apiKey}\`
            }
          });

          dgSocket.on('open', () => {
            console.log(\`Deepgram connected for user \${uId}\`);
            keepAliveInterval = setInterval(() => {
              if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
                dgSocket.send(JSON.stringify({ type: 'KeepAlive' }));
              }
            }, 5000);
          });

          dgSocket.on('message', (data) => {
            try {
              const message = JSON.parse(data.toString());
              if (message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {
                const result = message.channel.alternatives[0].transcript;
                if (result && dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', result, dgUserId);
                }
              }
            } catch (err) {}
          });

          dgSocket.on('error', (err) => {
            console.error('Deepgram Error:', err);
          });

          dgSocket.on('close', () => {
            console.log(\`Deepgram disconnected for user \${uId}\`);
            dgSocket = null;
            if (keepAliveInterval) {
              clearInterval(keepAliveInterval);
              keepAliveInterval = null;
            }
          });
        } catch (e) {
          console.error('Failed to create Deepgram socket', e);
        }
      });

      socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        }
      });`
);

code = code.replace(
  "socket.on('disconnect', () => {",
  `socket.on('disconnect', () => {
        if (dgSocket) {
          dgSocket.close();
          dgSocket = null;
        }`
);

fs.writeFileSync('server/index.ts', code);
console.log('Server updated');
