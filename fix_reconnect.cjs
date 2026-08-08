const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const targetReconnect = `                  socket.emit('start-transcription', dgRoomId, dgUserId);`;
const newReconnect = `                  // Wait, socket.emit on server sends to client. We need to tell client to resend start-transcription, or just call it directly.
                  // For simplicity, we just ask the client to reconnect.
                  socket.emit('deepgram-reconnect-request');`;

code = code.replace(targetReconnect, newReconnect);

fs.writeFileSync('server/index.ts', code);
