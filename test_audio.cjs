const io = require('socket.io-client');
const fs = require('fs');

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected');
  socket.emit('start-transcription', 'test-room-123', 'test-user-123');
  
  // Send some dummy audio chunks
  let count = 0;
  const interval = setInterval(() => {
    socket.emit('audio-chunk', Buffer.from([1, 2, 3, 4]));
    count++;
    if (count > 5) {
      clearInterval(interval);
      setTimeout(() => process.exit(0), 1000);
    }
  }, 250);
});

socket.on('transcription', (text, speaker) => {
  console.log('Transcription:', text, 'speaker:', speaker);
});

setTimeout(() => {
  console.log('Timeout');
  process.exit(0);
}, 5000);
