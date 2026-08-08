const fs = require('fs');
let code = fs.readFileSync('src/pages/CandidateInterview.tsx', 'utf8');

const importSelector = `import { DeviceSelector } from '../components/DeviceSelector';\n`;
code = code.replace(`import { useWebRTC }`, `${importSelector}import { useWebRTC }`);

const states = `  const [devicesSelected, setDevicesSelected] = useState(false);
  const [videoDeviceId, setVideoDeviceId] = useState('');
  const [audioDeviceId, setAudioDeviceId] = useState('');`;
code = code.replace(`  const [isCallEnded, setIsCallEnded] = useState(false);`, `${states}\n  const [isCallEnded, setIsCallEnded] = useState(false);`);

const oldHook = `  const { localStream, remoteStream, toggleVideo, toggleAudio, toggleScreenShare, isScreenSharing, transcript, endCall, isUploading } = useWebRTC(roomId, 'candidate-user');`;
const newHook = `  const { localStream, remoteStream, toggleVideo, toggleAudio, toggleScreenShare, isScreenSharing, transcript, endCall, isUploading } = useWebRTC(devicesSelected ? roomId : '', 'candidate-user', videoDeviceId, audioDeviceId);`;
code = code.replace(oldHook, newHook);

const renderDeviceSelector = `  if (!devicesSelected) {
    return <DeviceSelector onDevicesSelected={(v, a) => { setVideoDeviceId(v); setAudioDeviceId(a); setDevicesSelected(true); }} onCancel={() => window.history.back()} />;
  }

  if (showEndScreen) {`;
code = code.replace(`  if (showEndScreen) {`, renderDeviceSelector);

fs.writeFileSync('src/pages/CandidateInterview.tsx', code);
