const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const targetClose = `          live.on('close', () => {
            console.log(\`Deepgram disconnected for user \${uId}\`);
            dgSocket = null;
            if (keepAliveInterval) {
              clearInterval(keepAliveInterval);
              keepAliveInterval = null;
            }
          });`;

const newClose = `          live.on('close', () => {
            console.log(\`Deepgram disconnected for user \${uId}\`);
            dgSocket = null;
            if (keepAliveInterval) {
              clearInterval(keepAliveInterval);
              keepAliveInterval = null;
            }
            
            // Auto-reconnect if the socket is still connected
            if (socket.connected) {
              console.log(\`Attempting to reconnect Deepgram for user \${uId}...\`);
              setTimeout(() => {
                if (socket.connected && !dgSocket) {
                  // Trigger the same setup logic
                  socket.emit('start-transcription', dgRoomId, dgUserId);
                }
              }, 1000);
            }
          });`;

code = code.replace(targetClose, newClose);

fs.writeFileSync('server/index.ts', code);
