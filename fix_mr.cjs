const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "mediaRecorderRef.current = new MediaRecorder(localStream, { mimeType: 'audio/webm' });",
  "const options = MediaRecorder.isTypeSupported('audio/webm') ? { mimeType: 'audio/webm' } : undefined; mediaRecorderRef.current = new MediaRecorder(localStream, options);"
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Fixed MediaRecorder');
