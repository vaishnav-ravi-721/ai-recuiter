const fs = require('fs');

let indexCode = fs.readFileSync('server/index.ts', 'utf8');

indexCode = indexCode.replace(
  "const live = deepgram.listen.v1.connect({",
  "const live = await deepgram.listen.v1.connect({"
);

// We're inside an async function? Wait, let's check `io.on('connection', (socket) => {`
// Is the handler async? `socket.on('join-room', (roomId, userId) => {` might be async, but maybe it isn't.
