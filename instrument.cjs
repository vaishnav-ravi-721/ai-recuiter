const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "const startRecording = async () => {",
  `const startRecording = async () => {
      console.log('[Deepgram Debug] 1. API key/token retrieval started');`
);

code = code.replace(
  "const tokenData = await tokenRes.json();",
  `const tokenData = await tokenRes.json();
        console.log('[Deepgram Debug] 1. API key/token retrieval result:', tokenData.key ? 'Success' : 'Failed');`
);

code = code.replace(
  "if (tokenData.key) {",
  `if (tokenData.key) {
          console.log('[Deepgram Debug] 2. WebSocket creation started');`
);

code = code.replace(
  "dgSocket.onopen = () => {",
  `dgSocket.onopen = () => {
            console.log('[Deepgram Debug] 3. WebSocket onopen event triggered');`
);

code = code.replace(
  "dgSocket.onclose = (e) => console.log('Deepgram connection closed', e);",
  "dgSocket.onclose = (e) => console.log('[Deepgram Debug] 5. WebSocket onclose event. Code:', e.code, 'Reason:', e.reason);"
);

code = code.replace(
  "dgSocket.onerror = (e) => console.error('Deepgram connection error', e);",
  "dgSocket.onerror = (e) => console.error('[Deepgram Debug] 4. WebSocket onerror event:', e);"
);

code = code.replace(
  "const options = undefined; // MediaRecorder.isTypeSupported('audio/webm') ? { mimeType: 'audio/webm' } : undefined;",
  `console.log('[Deepgram Debug] 6. getUserMedia() success (localStream exists):', !!localStream);
              const options = undefined;`
);

code = code.replace(
  "const audioTrack = localStream.getAudioTracks()[0];",
  `const audioTrack = localStream.getAudioTracks()[0];
              console.log('[Deepgram Debug] 7. Audio track count:', localStream.getAudioTracks().length);`
);

code = code.replace(
  "mediaRecorderRef.current = new MediaRecorder(audioStream, options);",
  `console.log('[Deepgram Debug] 8. MediaRecorder creation');
              mediaRecorderRef.current = new MediaRecorder(audioStream, options);
              console.log('[Deepgram Debug] 9. MediaRecorder state (after creation):', mediaRecorderRef.current.state);`
);

code = code.replace(
  "mediaRecorderRef.current.addEventListener('dataavailable', (event) => {",
  `mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
                console.log('[Deepgram Debug] 10. dataavailable event. Blob size:', event.data.size);`
);

code = code.replace(
  "console.log('MediaRecorder data available', event.data.size);",
  ""
);

code = code.replace(
  "if (dgSocket.readyState === WebSocket.OPEN) {",
  `if (dgSocket.readyState === WebSocket.OPEN) {
                    console.log('[Deepgram Debug] 11. Sending to Deepgram. Bytes sent:', event.data.size);`
);

code = code.replace(
  "if (result) console.log('Deepgram transcript:', result);",
  "if (result) console.log('[Deepgram Debug] 12. Transcript received:', result);"
);

code = code.replace(
  "const data = JSON.parse(message.data);",
  `// console.log('[Deepgram Debug] 13. Network WebSocket frames (message received)');
            const data = JSON.parse(message.data);`
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Instrumented useWebRTC.ts');
