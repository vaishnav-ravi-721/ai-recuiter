const fs = require('fs');

let code = fs.readFileSync('server/index.ts', 'utf8');

const t = `          const deepgram = new DeepgramClient({ apiKey });
          const live = await deepgram.listen.v1.connect({
            model: 'nova-3',
            language: 'multi',
            smart_format: "true",
            punctuate: "true",
            interim_results: "true",
            vad_events: "true",
            endpointing: "500",
            utterance_end_ms: 2000,
            keywords: ['React:2', 'Node.js:2', 'Java:2', 'Spring Boot:2', 'TypeScript:2', 'JavaScript:2', 'Angular:2', 'Vue:2', 'Docker:2', 'Kubernetes:2', 'Redis:2', 'MongoDB:2', 'PostgreSQL:2', 'REST API:2', 'GraphQL:2', 'JWT:2', 'OAuth:2', 'CI/CD:2', 'Git:2', 'GitHub:2', 'AWS:2', 'Azure:2', 'GCP:2', 'Microservices:2', 'Express.js:2', 'Next.js:2']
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
                live.sendKeepAlive({ type: "KeepAlive" });
              }
            }, 5000);
          });

          live.on('message', async (data) => {
            try {
              if (data.type === "Results" && data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
                const result = data.channel.alternatives[0].transcript;
                const is_final = data.is_final;
                const speech_final = data.speech_final;
                
                if (dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', {
                    text: result || '',
                    speaker: dgUserId,
                    isFinal: is_final,
                    speechFinal: speech_final
                  });
                }
              } else if (data.type === "UtteranceEnd") {
                if (dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', {
                    text: '',
                    speaker: dgUserId,
                    isFinal: true,
                    speechFinal: true,
                    isUtteranceEnd: true
                  });
                }
              }
            } catch (err) {
              console.error('Deepgram message parse error:', err);
            }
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
            
            // Auto-reconnect if the socket is still connected
            if (socket.connected) {
              console.log(\`Attempting to reconnect Deepgram for user \${uId}...\`);
              setTimeout(() => {
                if (socket.connected && !dgSocket) {
                  // Trigger the same setup logic
                  // Wait, socket.emit on server sends to client. We need to tell client to resend start-transcription, or just call it directly.
                  // For simplicity, we just ask the client to reconnect.
                  socket.emit('deepgram-reconnect-request');
                }
              }, 1000);
            }
          });`;

const n = `          const keywords = ['React:2', 'Node.js:2', 'Java:2', 'Spring Boot:2', 'TypeScript:2', 'JavaScript:2', 'Angular:2', 'Vue:2', 'Docker:2', 'Kubernetes:2', 'Redis:2', 'MongoDB:2', 'PostgreSQL:2', 'REST API:2', 'GraphQL:2', 'JWT:2', 'OAuth:2', 'CI/CD:2', 'Git:2', 'GitHub:2', 'AWS:2', 'Azure:2', 'GCP:2', 'Microservices:2', 'Express.js:2', 'Next.js:2'].map(k => \`keywords=\${encodeURIComponent(k)}\`).join('&');
          const wsUrl = \`wss://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true&punctuate=true&interim_results=true&vad_events=true&endpointing=500&utterance_end_ms=2000&\${keywords}\`;
          
          const live = new WebSocket(wsUrl, {
            headers: {
              Authorization: \`Token \${apiKey}\`
            }
          });

          dgSocket = live;

          live.on('open', () => {
            if (dgBuffer.length > 0) {
              dgBuffer.forEach(c => live.send(c));
              dgBuffer = [];
            }
            console.log(\`Deepgram connected for user \${uId}\`);
            keepAliveInterval = setInterval(() => {
              if (live.readyState === WebSocket.OPEN) {
                live.send(JSON.stringify({ type: "KeepAlive" }));
              }
            }, 5000);
          });

          live.on('message', async (dataStr) => {
            try {
              const data = JSON.parse(dataStr.toString());
              if (data.type === "Results" && data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
                const result = data.channel.alternatives[0].transcript;
                const is_final = data.is_final;
                const speech_final = data.speech_final;
                
                if (dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', {
                    text: result || '',
                    speaker: dgUserId,
                    isFinal: is_final,
                    speechFinal: speech_final
                  });
                }
              } else if (data.type === "UtteranceEnd") {
                if (dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', {
                    text: '',
                    speaker: dgUserId,
                    isFinal: true,
                    speechFinal: true,
                    isUtteranceEnd: true
                  });
                }
              }
            } catch (err) {
              console.error('Deepgram message parse error:', err);
            }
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
            
            if (socket.connected) {
              console.log(\`Attempting to reconnect Deepgram for user \${uId}...\`);
              setTimeout(() => {
                if (socket.connected && !dgSocket) {
                  socket.emit('deepgram-reconnect-request');
                }
              }, 1000);
            }
          });`;

code = code.replace(t, n);

// we also need to fix dgSocket.sendMedia to dgSocket.send
code = code.replace(/dgSocket\.sendMedia\(chunk\);/g, 'dgSocket.send(chunk);');
// and check for WebSocket OPEN
code = code.replace(/dgSocket\.readyState === 1 \/\* OPEN \*\//g, 'dgSocket.readyState === WebSocket.OPEN');

fs.writeFileSync('server/index.ts', code);
