const fs = require('fs');

let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

// We want to start Deepgram as soon as we have localStream, but mediaRecorder mixed might need both?
// Actually, mediaRecorder can just record the mixed stream, but if remoteStream isn't there, just record local.

const t = `  // Start recording only when both streams are connected
  useEffect(() => {
    if (!localStream || !remoteStream || mediaRecorderRef.current) return;

    const startRecording = async () => {`;

const n = `  // Start recording when local stream is ready
  useEffect(() => {
    if (!localStream || mediaRecorderRef.current) return;

    const startRecording = async () => {`;

code = code.replace(t, n);

// Also need to handle remoteStream being optional in startRecording
const t2 = `        if (remoteStream.getAudioTracks().length > 0) {
           const remoteSource = audioContext.createMediaStreamSource(new MediaStream([remoteStream.getAudioTracks()[0]]));
           remoteSource.connect(dest);
        }`;
const n2 = `        if (remoteStream && remoteStream.getAudioTracks().length > 0) {
           const remoteSource = audioContext.createMediaStreamSource(new MediaStream([remoteStream.getAudioTracks()[0]]));
           remoteSource.connect(dest);
        }`;
code = code.replace(t2, n2);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
