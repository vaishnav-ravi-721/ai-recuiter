const fs = require('fs');
let code = fs.readFileSync('src/pages/Interview.tsx', 'utf8');

// Add import
const importSelector = `import { DeviceSelector } from '../components/DeviceSelector';\n`;
code = code.replace(`import { useWebRTC }`, `${importSelector}import { useWebRTC }`);

// Add states
const states = `  const [devicesSelected, setDevicesSelected] = useState(false);
  const [videoDeviceId, setVideoDeviceId] = useState('');
  const [audioDeviceId, setAudioDeviceId] = useState('');`;

code = code.replace(`  const [isCallEnded, setIsCallEnded] = useState(false);`, `${states}\n  const [isCallEnded, setIsCallEnded] = useState(false);`);

// Update hook
const oldHook = `  const { localStream, remoteStream, toggleVideo, toggleAudio, transcript, endCall, isUploading } = useWebRTC(candidateId, 'interviewer-user');`;
const newHook = `  const { localStream, remoteStream, toggleVideo, toggleAudio, transcript, endCall, isUploading } = useWebRTC(devicesSelected ? candidateId : '', 'interviewer-user', videoDeviceId, audioDeviceId);`;
code = code.replace(oldHook, newHook);

// Add DeviceSelector render before the main render
const renderDeviceSelector = `  if (!devicesSelected) {
    return <DeviceSelector onDevicesSelected={(v, a) => { setVideoDeviceId(v); setAudioDeviceId(a); setDevicesSelected(true); }} onCancel={() => window.history.back()} />;
  }

  if (showEndScreen) {`;
code = code.replace(`  if (showEndScreen) {`, renderDeviceSelector);

fs.writeFileSync('src/pages/Interview.tsx', code);
