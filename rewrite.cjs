const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

// Remove deepgram logic from initCall
const deepgramLogic = `
        // Deepgram integration via native WebSockets
        const tokenRes = await fetch('/api/gemini/deepgram-token');
        const tokenData = await tokenRes.json();
        
        if (tokenData.key) {
          const dgSocket = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true', ['token', tokenData.key]);
          
          dgSocket.onopen = () => {
            console.log('Deepgram connection opened');
            
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
              if (event.data.size > 0) {
                audioChunksRef.current.push(event.data);
                if (dgSocket.readyState === WebSocket.OPEN) {
                  dgSocket.send(event.data);
                }
              }
            });
            mediaRecorderRef.current.start(250);
          };
          
          dgSocket.onmessage = (message) => {
            const data = JSON.parse(message.data);
            if (data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
              const result = data.channel.alternatives[0].transcript;
              if (result) {
                socketRef.current?.emit('transcription', result, userId);
              }
            }
          };
          
          deepgramSocketRef.current = dgSocket;
        }
`;

code = code.replace(deepgramLogic, '');

// Insert new useEffect for starting deepgram later
const newUseEffect = `
  // Start recording and Deepgram only when both streams are connected
  useEffect(() => {
    if (!localStream || !remoteStream || deepgramSocketRef.current) return;

    const startRecording = async () => {
      try {
        const tokenRes = await fetch('/api/gemini/deepgram-token');
        const tokenData = await tokenRes.json();
        
        if (tokenData.key) {
          const dgSocket = new WebSocket('wss://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true', ['token', tokenData.key]);
          
          dgSocket.onopen = () => {
            console.log('Deepgram connection opened, starting recording');
            
            try {
              mediaRecorderRef.current = new MediaRecorder(localStream, { mimeType: 'audio/webm' });
              mediaRecorderRef.current.addEventListener('dataavailable', (event) => {
                if (event.data.size > 0) {
                  audioChunksRef.current.push(event.data);
                  if (dgSocket.readyState === WebSocket.OPEN) {
                    dgSocket.send(event.data);
                  }
                }
              });
              mediaRecorderRef.current.start(250);
            } catch (err) {
              console.error('Failed to start MediaRecorder', err);
            }
          };
          
          dgSocket.onmessage = (message) => {
            const data = JSON.parse(message.data);
            if (data.channel && data.channel.alternatives && data.channel.alternatives.length > 0) {
              const result = data.channel.alternatives[0].transcript;
              if (result) {
                socketRef.current?.emit('transcription', result, userId);
              }
            }
          };
          
          deepgramSocketRef.current = dgSocket;
        }
      } catch (err) {
        console.error('Error initializing deepgram/recording', err);
      }
    };

    startRecording();
  }, [localStream, remoteStream, userId]);
`;

code = code.replace('const createPeerConnection = () => {', newUseEffect + '\n  const createPeerConnection = () => {');

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log("Rewrote src/hooks/useWebRTC.ts");
