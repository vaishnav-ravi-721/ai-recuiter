const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

if (!code.includes("import { DeepgramClient } from '@deepgram/sdk';")) {
  code = code.replace("import WebSocket from 'ws';", "import WebSocket from 'ws';\nimport { DeepgramClient } from '@deepgram/sdk';");
}

const sdkRegex = /dgSocket = new WebSocket\([\s\S]*?dgSocket = null;\s+if \(keepAliveInterval\) \{[\s\S]*?\}\s+\}\);/m;

const sdkReplacement = `const deepgram = new DeepgramClient({ apiKey });
          const live = deepgram.listen.v1.connect({
            model: 'nova-3',
            language: 'multi',
            smart_format: true,
            endpointing: 300,
          });

          // Wait for connection to open before sending data if needed, but deepgram sdk queues sends
          dgSocket = live;

          live.on('open', () => {
            if (dgBuffer.length > 0) {
              dgBuffer.forEach(c => live.sendMedia(c));
              dgBuffer = [];
            }
            console.log(\`Deepgram connected for user \${uId}\`);
            keepAliveInterval = setInterval(() => {
              if (live.readyState === 1 /* OPEN */) {
                live.sendKeepAlive();
              }
            }, 5000);
          });

          live.on('message', async (data) => {
            try {
              if (data.type === "Results" && data.is_final && data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
                const result = data.channel.alternatives[0].transcript;
                if (result && result.trim().length > 0 && dgRoomId && dgUserId) {
                  const cleanedResult = await transliterateHinglish(result);
                  io.to(dgRoomId).emit('transcription', cleanedResult, dgUserId);
                }
              }
            } catch (err) {}
          });

          live.on('error', (err) => {
            console.error('Deepgram Error:', err);
          });

          live.on('close', () => {
            console.log(\`Deepgram disconnected for user \${uId}\`);
            dgSocket = null;
            if (keepAliveInterval) {
              clearInterval(keepAliveInterval);
              keepAliveInterval = null;
            }
          });`;

code = code.replace(sdkRegex, sdkReplacement);

const oldBufferPush = `      socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        } else {
          dgBuffer.push(chunk);
        }
      });`;

const newBufferPush = `      socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === 1 /* OPEN */) {
          dgSocket.sendMedia ? dgSocket.sendMedia(chunk) : dgSocket.send(chunk);
        } else {
          dgBuffer.push(chunk);
        }
      });`;
      
code = code.replace(oldBufferPush, newBufferPush);

fs.writeFileSync('server/index.ts', code);
console.log('Patched with DeepgramClient');
