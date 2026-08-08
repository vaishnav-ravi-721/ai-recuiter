const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');
code = code.replace(
  "if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {\\n      mediaRecorderRef.current.stop();\\n    }",
  "if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {\\n      mediaRecorderRef.current.stop();\\n    }\\n    if (liveRecorderRef.current && liveRecorderRef.current.state !== 'inactive') {\\n      liveRecorderRef.current.stop();\\n    }"
);
fs.writeFileSync('src/hooks/useWebRTC.ts', code);
