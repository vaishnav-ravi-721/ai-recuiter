const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const t = `          live.on('message', async (data) => {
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
              }
            } catch (err) {
              console.error('Deepgram message parse error:', err);
            }
          });
          
          live.on('message', async (data) => {
            try {
                if (dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', {
                    text: '',
                    speaker: dgUserId,
                    isFinal: true,
                    speechFinal: true,
                    isUtteranceEnd: true
                  });
                }
            } catch (err) {
              console.error(err);
            }
          });`;

const n = `          live.on('message', async (data) => {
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
          });`;

code = code.replace(t, n);
fs.writeFileSync('server/index.ts', code);
