const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "mediaRecorderRef.current = new MediaRecorder(localStream, options);",
  "const audioTrack = localStream.getAudioTracks()[0];\n              const audioStream = audioTrack ? new MediaStream([audioTrack]) : localStream;\n              mediaRecorderRef.current = new MediaRecorder(audioStream, options);"
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Fixed MediaRecorder to use audio stream only');
