const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace("socket.on('start-transcription', (rId, uId) => {", "socket.on('start-transcription', async (rId, uId) => {");

code = code.replace("const live = deepgram.listen.v1.connect({", "const live = await deepgram.listen.v1.connect({");

fs.writeFileSync('server/index.ts', code);
console.log('Fixed await');
