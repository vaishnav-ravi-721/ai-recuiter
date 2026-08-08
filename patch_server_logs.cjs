const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace("socket.on('start-transcription', async (rId, uId) => {", 
  "socket.on('start-transcription', async (rId, uId) => {\n        console.log(`[Deepgram] start-transcription received for room ${rId} user ${uId}`);");

code = code.replace("socket.on('audio-chunk', (chunk) => {",
  "let chunkCount = 0;\n      socket.on('audio-chunk', (chunk) => {\n        if (chunkCount++ % 20 === 0) console.log(`[Deepgram] audio-chunk received. Total chunks: ${chunkCount}, socket state: ${dgSocket?.readyState}`);");

fs.writeFileSync('server/index.ts', code);
console.log('Patched');
