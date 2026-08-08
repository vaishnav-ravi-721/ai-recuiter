const fs = require('fs');
['src/pages/Interview.tsx', 'src/pages/CandidateInterview.tsx'].forEach(file => {
  let code = fs.readFileSync(file, 'utf8');
  
  // Extract states
  const statesMatch = code.match(/  const \[devicesSelected, setDevicesSelected\] = useState\(false\);\n  const \[videoDeviceId, setVideoDeviceId\] = useState\(''\);\n  const \[audioDeviceId, setAudioDeviceId\] = useState\(''\);\n/);
  
  if (statesMatch) {
    code = code.replace(statesMatch[0], '');
    
    // insert before useWebRTC
    const useWebRTCStr = code.includes('useWebRTC(devicesSelected ? candidateId') ? 
      "  const { localStream, remoteStream" : 
      "  const { localStream, remoteStream";
      
    const insertIdx = code.indexOf(useWebRTCStr);
    code = code.slice(0, insertIdx) + statesMatch[0] + code.slice(insertIdx);
    
    fs.writeFileSync(file, code);
  }
});
