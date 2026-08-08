const fs = require('fs');
let code = fs.readFileSync('src/pages/CandidateInterview.tsx', 'utf8');
code = code.replace("useWebRTC(candidateId, 'candidate-user')", "useWebRTC(devicesSelected ? candidateId : '', 'candidate-user', videoDeviceId, audioDeviceId)");
fs.writeFileSync('src/pages/CandidateInterview.tsx', code);
