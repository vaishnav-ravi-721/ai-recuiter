const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

if (!code.includes('const liveRecorderRef')) {
  code = code.replace(
    'const mediaRecorderRef = useRef<MediaRecorder | null>(null);',
    'const mediaRecorderRef = useRef<MediaRecorder | null>(null);\n  const liveRecorderRef = useRef<MediaRecorder | null>(null);'
  );
}

const targetRecording = `    const startRecording = async () => {
      try {
        console.log('[Deepgram Debug] 8. MediaRecorder creation');
        const audioTrack = localStream.getAudioTracks()[0];
        const audioStream = audioTrack ? new MediaStream([audioTrack]) : localStream;
        const options = undefined;
        mediaRecorderRef.current = new MediaRecorder(audioStream, options);
        console.log('[Deepgram Debug] 9. MediaRecorder state (after creation):', mediaRecorderRef.current.state);
        
        socketRef.current?.emit('start-transcription', roomId, userId);
        
        socketRef.current?.on('deepgram-reconnect-request', () => {
          socketRef.current?.emit('start-transcription', roomId, userId);
        });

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
    };`;

const newRecording = `    const startRecording = async () => {
      try {
        console.log('[Deepgram Debug] 8. MediaRecorder creation');
        
        // 1. Setup Mixed Recording (for Supabase Upload)
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = audioContext.createMediaStreamDestination();
        
        if (localStream.getAudioTracks().length > 0) {
           const localSource = audioContext.createMediaStreamSource(new MediaStream([localStream.getAudioTracks()[0]]));
           localSource.connect(dest);
        }
        if (remoteStream.getAudioTracks().length > 0) {
           const remoteSource = audioContext.createMediaStreamSource(new MediaStream([remoteStream.getAudioTracks()[0]]));
           remoteSource.connect(dest);
        }

        const mixedStream = dest.stream;
        mediaRecorderRef.current = new MediaRecorder(mixedStream);
        mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        });
        mediaRecorderRef.current.start(1000);
        console.log('[Deepgram Debug] 9. MediaRecorder state (after creation):', mediaRecorderRef.current.state);

        // 2. Setup Live Recording (for Deepgram)
        const audioTrack = localStream.getAudioTracks()[0];
        const audioStream = audioTrack ? new MediaStream([audioTrack]) : localStream;
        
        liveRecorderRef.current = new MediaRecorder(audioStream);
        
        socketRef.current?.emit('start-transcription', roomId, userId);
        
        socketRef.current?.on('deepgram-reconnect-request', () => {
          socketRef.current?.emit('start-transcription', roomId, userId);
        });

        liveRecorderRef.current.addEventListener('dataavailable', (event) => {
          if (event.data.size > 0) {
            socketRef.current?.emit('audio-chunk', event.data);
          }
        });
        liveRecorderRef.current.start(250);
      } catch (err) {
        console.error('Failed to start MediaRecorder', err);
      }
    };`;

code = code.replace(targetRecording, newRecording);

const targetCleanup = `      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();`;
const newCleanup = `      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
      if (liveRecorderRef.current && liveRecorderRef.current.state !== 'inactive') liveRecorderRef.current.stop();`;
code = code.replace(targetCleanup, newCleanup);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Fixed useWebRTC.ts');
