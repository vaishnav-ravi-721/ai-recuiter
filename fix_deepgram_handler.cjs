const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const targetHandler = `          live.on('message', async (data) => {
            try {
              if (data.type === "Results" && data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
                const result = data.channel.alternatives[0].transcript;
                const is_final = data.is_final;
                const speech_final = data.speech_final;
                
                if (result && result.trim().length > 0 && dgRoomId && dgUserId) {
                  io.to(dgRoomId).emit('transcription', {
                    text: result,
                    speaker: dgUserId,
                    isFinal: is_final,
                    speechFinal: speech_final
                  });
                }
              } else if (data.type === "UtteranceEnd") {
                // If we receive UtteranceEnd, we might want to signal that speech is complete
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
            } catch (err) {}
          });`;

const newHandler = `          live.on('message', async (data) => {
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
            } catch (err) {}
          });`;

code = code.replace(targetHandler, newHandler);
fs.writeFileSync('server/index.ts', code);
