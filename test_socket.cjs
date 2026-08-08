const io = require('socket.io-client');
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected to local server');
  socket.emit('start-transcription', 'test-room', 'test-user');
});

socket.on('transcription', (text, speaker) => {
  console.log('Transcription:', text, speaker);
});

setTimeout(() => {
  console.log('Done waiting');
  process.exit(0);
}, 5000);
