const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

if (!code.includes('import { transliterateHinglish } from')) {
    code = code.replace("import candidateRoutes from './routes/candidateRoutes';", "import candidateRoutes from './routes/candidateRoutes';\nimport { transliterateHinglish } from './services/aiService';");
}

code = code.replace(
  "dgSocket.on('message', (data) => {",
  "dgSocket.on('message', async (data) => {"
);

const beforeEmit = `                if (result && result.trim().length > 0 && dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', result, dgUserId);
                }`;
const afterEmit = `                if (result && result.trim().length > 0 && dgRoomId && dgUserId) {
                  const cleanedResult = await transliterateHinglish(result);
                  io.to(dgRoomId).emit('transcription', cleanedResult, dgUserId);
                }`;

code = code.replace(beforeEmit, afterEmit);

fs.writeFileSync('server/index.ts', code);
console.log('Patched server/index.ts');
