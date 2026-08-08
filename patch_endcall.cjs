const fs = require('fs');

let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const t = `    localStream?.getTracks().forEach(track => track.stop());`;

const n = `    localStream?.getTracks().forEach(track => track.stop());
    remoteStream?.getTracks().forEach(track => track.stop());
    if (socketRef.current) {
      socketRef.current.disconnect();
    }`;

code = code.replace(t, n);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
