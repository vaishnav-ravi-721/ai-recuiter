const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "// Start recording and Deepgram only when both streams are connected",
  "// Start recording only when both streams are connected"
);

code = code.replace(/const startRecording = async \(\) => \{[\s\S]*?startRecording\(\);\n  \}, \[localStream, remoteStream, userId\]\);/g, `const startRecording = async () => {
      try {
        console.log('[Deepgram Debug] 8. MediaRecorder creation');
        const audioTrack = localStream.getAudioTracks()[0];
        const audioStream = audioTrack ? new MediaStream([audioTrack]) : localStream;
        const options = undefined;
        mediaRecorderRef.current = new MediaRecorder(audioStream, options);
        console.log('[Deepgram Debug] 9. MediaRecorder state (after creation):', mediaRecorderRef.current.state);
        
        socketRef.current?.emit('start-transcription', roomId, userId);

        mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
            socketRef.current?.emit('audio-chunk', event.data);
          }
        });
        mediaRecorderRef.current.start(250);
      } catch (err) {
        console.error('Failed to start MediaRecorder', err);
      }
    };
    startRecording();
  }, [localStream, remoteStream, userId]);`);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Client updated');
