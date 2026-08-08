const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const startIdx = code.indexOf('// Deepgram integration via native WebSockets');
const endIdx = code.indexOf("socketRef.current?.emit('join-room', roomId, userId);");

if (startIdx !== -1 && endIdx !== -1) {
  code = code.substring(0, startIdx) + code.substring(endIdx);
  fs.writeFileSync('src/hooks/useWebRTC.ts', code);
  console.log("Deepgram init removed from initCall.");
} else {
  console.log("Could not find start or end index.");
}
