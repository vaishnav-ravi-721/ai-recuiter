const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

if (!code.includes("import { createClient } from '@deepgram/sdk';")) {
  code = code.replace("import WebSocket from 'ws';", "import WebSocket from 'ws';\nimport { createClient } from '@deepgram/sdk';");
}

const oldInit = `          dgSocket = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-3&language=en-IN&smart_format=true&keepalive=true&endpointing=300', {
            headers: {
              Authorization: \`Token \${apiKey}\`
            }
          });

          dgSocket.on('open', () => {
            if (dgBuffer.length > 0) {
              dgBuffer.forEach(c => dgSocket.send(c));
              dgBuffer = [];
            }
            console.log(\`Deepgram connected for user \${uId}\`);
            keepAliveInterval = setInterval(() => {
              if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
                dgSocket.send(JSON.stringify({ type: 'KeepAlive' }));
              }
            }, 5000);
          });

          dgSocket.on('message', async (data) => {
            // console.log('Deepgram message:', data.toString());
            // console.log('Deepgram message length:', data.length);
            try {
              const message = JSON.parse(data.toString());
              if (message.is_final && message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {
                const result = message.channel.alternatives[0].transcript;
                if (result && result.trim().length > 0 && dgRoomId && dgUserId) {
                  const cleanedResult = await transliterateHinglish(result);
                  io.to(dgRoomId).emit('transcription', cleanedResult, dgUserId);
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
          });`;

const newInit = `          const deepgram = createClient(apiKey);
          const live = deepgram.listen.live({
            model: 'nova-3',
            language: 'multi',
            smart_format: true,
            endpointing: 300,
          });
          
          dgSocket = live; // Using the 'live' instance as our dgSocket equivalent

          live.on('open', () => {
            if (dgBuffer.length > 0) {
              dgBuffer.forEach(c => live.send(c));
              dgBuffer = [];
            }
            console.log(\`Deepgram SDK connected for user \${uId}\`);
            // The Deepgram SDK handles keepalive automatically, but we can send KeepAlive if we want
            keepAliveInterval = setInterval(() => {
              if (live.getReadyState() === 1 /* OPEN */) {
                live.keepAlive();
              }
            }, 10000);
          });

          live.on('Results', async (data) => {
            try {
              if (data.is_final && data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
                const result = data.channel.alternatives[0].transcript;
                if (result && result.trim().length > 0 && dgRoomId && dgUserId) {
                  const cleanedResult = await transliterateHinglish(result);
                  io.to(dgRoomId).emit('transcription', cleanedResult, dgUserId);
                }
              }
            } catch (err) {
              console.error('Error handling result', err);
            }
          });

          live.on('error', (err) => {
            console.error('Deepgram SDK Error:', err);
          });

          live.on('close', () => {
            console.log(\`Deepgram SDK disconnected for user \${uId}\`);
            dgSocket = null;
            if (keepAliveInterval) {
              clearInterval(keepAliveInterval);
              keepAliveInterval = null;
            }
          });`;

code = code.replace(oldInit, newInit);

const bufferPushReplace = `      socket.on('audio-chunk', (chunk) => {
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        } else {
          dgBuffer.push(chunk);
        }
      });`;
const newBufferPushReplace = `      socket.on('audio-chunk', (chunk) => {
        // Deepgram live object uses getReadyState() which returns 1 for OPEN
        if (dgSocket && typeof dgSocket.getReadyState === 'function' && dgSocket.getReadyState() === 1) {
          dgSocket.send(chunk);
        } else if (dgSocket && dgSocket.readyState === WebSocket.OPEN) { // fallback
          dgSocket.send(chunk);
        } else {
          dgBuffer.push(chunk);
        }
      });`;
code = code.replace(bufferPushReplace, newBufferPushReplace);

fs.writeFileSync('server/index.ts', code);
console.log('Replaced dgSocket with @deepgram/sdk');
