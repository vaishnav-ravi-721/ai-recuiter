const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const targetListener = `        socketRef.current?.emit('start-transcription', roomId, userId);`;

const newListener = `        socketRef.current?.emit('start-transcription', roomId, userId);
        
        socketRef.current?.on('deepgram-reconnect-request', () => {
          socketRef.current?.emit('start-transcription', roomId, userId);
        });`;

code = code.replace(targetListener, newListener);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
