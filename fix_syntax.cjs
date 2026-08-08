const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const t = `                  io.to(dgRoomId).emit('transcription', {
                    text: '',
                    speaker: dgUserId,
                    isFinal: true,
                    speechFinal: true,
                    isUtteranceEnd: true
                  });
                }
              }
            } catch (err) {}`;

const n = `                  io.to(dgRoomId).emit('transcription', {
                    text: '',
                    speaker: dgUserId,
                    isFinal: true,
                    speechFinal: true,
                    isUtteranceEnd: true
                  });
                }
            } catch (err) {
              console.error(err);
            }`;

code = code.replace(t, n);

fs.writeFileSync('server/index.ts', code);
console.log('Fixed syntax');
