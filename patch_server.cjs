const fs = require('fs');

let code = fs.readFileSync('server/index.ts', 'utf8');

const t = `  io.on('connection', (socket) => {
    console.log('a user connected:', socket.id);

    socket.on('join-room', (roomId, userId) => {
      socket.join(roomId);
      socket.to(roomId).emit('user-connected', userId);
      console.log(\`User \${userId} joined room \${roomId}\`);

      socket.on('disconnect', () => {`;

const n = `  io.on('connection', (socket) => {
    console.log('a user connected:', socket.id);

    let currentRoom = null;
    let currentUserId = null;
    let dgSocket = null;
    let dgBuffer = [];
    let keepAliveInterval = null;

    socket.on('join-room', (roomId, userId) => {
      currentRoom = roomId;
      currentUserId = userId;
      socket.join(roomId);
      socket.to(roomId).emit('user-connected', userId);
      console.log(\`User \${userId} joined room \${roomId}\`);
    });

    socket.on('disconnect', () => {
      const roomId = currentRoom;
      const userId = currentUserId;`;

code = code.replace(t, n);

const t2 = `      socket.on('offer', (offer, toId) => {
        socket.to(roomId).emit('offer', offer, socket.id);
      });
      socket.on('answer', (answer, toId) => {
        socket.to(roomId).emit('answer', answer, socket.id);
      });
      socket.on('ice-candidate', (candidate, toId) => {
        socket.to(roomId).emit('ice-candidate', candidate, socket.id);
      });
      socket.on('transcription', (text, speaker) => {
        io.to(roomId).emit('transcription', text, speaker);
      });

      let dgSocket = null;
      let dgBuffer = [];
      let dgRoomId = null;
      let dgUserId = null;
      let keepAliveInterval = null;`;

const n2 = `    socket.on('offer', (offer, toId) => {
      if (currentRoom) socket.to(currentRoom).emit('offer', offer, socket.id);
    });
    socket.on('answer', (answer, toId) => {
      if (currentRoom) socket.to(currentRoom).emit('answer', answer, socket.id);
    });
    socket.on('ice-candidate', (candidate, toId) => {
      if (currentRoom) socket.to(currentRoom).emit('ice-candidate', candidate, socket.id);
    });
    socket.on('transcription', (text, speaker) => {
      if (currentRoom) io.to(currentRoom).emit('transcription', text, speaker);
    });`;
code = code.replace(t2, n2);

const t3 = `      socket.on('start-transcription', async (rId, uId) => {
        console.log(\`[Deepgram] start-transcription received for room \${rId} user \${uId}\`);
        dgRoomId = rId;
        dgUserId = uId;`;

const n3 = `    socket.on('start-transcription', async (rId, uId) => {
      console.log(\`[Deepgram] start-transcription received for room \${rId} user \${uId}\`);
      currentRoom = rId;
      currentUserId = uId;`;
code = code.replace(t3, n3);


const t4 = `                                if (dgRoomId && dgUserId) {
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
                    speaker: dgUserId,`;
const n4 = `                if (currentRoom && currentUserId) {
                  io.to(currentRoom).emit('transcription', {
                    text: result || '',
                    speaker: currentUserId,
                    isFinal: is_final,
                    speechFinal: speech_final
                  });
                }
              } else if (data.type === "UtteranceEnd") {
                if (currentRoom && currentUserId) {
                  io.to(currentRoom).emit('transcription', {
                    text: '',
                    speaker: currentUserId,`;
code = code.replace(t4, n4);

const t5 = `      let chunkCount = 0;
      socket.on('audio-chunk', (chunk) => {
        if (chunkCount++ % 20 === 0) console.log(\`[Deepgram] audio-chunk received. Total chunks: \${chunkCount}, socket state: \${dgSocket?.readyState}\`);
        if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
          dgSocket.send(chunk);
        } else {
          dgBuffer.push(chunk);
        }
      });
    });
  });`;

const n5 = `    let chunkCount = 0;
    socket.on('audio-chunk', (chunk) => {
      if (chunkCount++ % 20 === 0) console.log(\`[Deepgram] audio-chunk received. Total chunks: \${chunkCount}, socket state: \${dgSocket?.readyState}\`);
      if (dgSocket && dgSocket.readyState === WebSocket.OPEN) {
        dgSocket.send(chunk);
      } else {
        dgBuffer.push(chunk);
      }
    });
  });`;
code = code.replace(t5, n5);

fs.writeFileSync('server/index.ts', code);
