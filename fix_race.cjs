const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "const startRecording = async () => {",
  "deepgramSocketRef.current = 'pending';\n    const startRecording = async () => {"
);

code = code.replace(
  "deepgramSocketRef.current = dgSocket;",
  "deepgramSocketRef.current = dgSocket;"
);

// If error happens before dgSocket is assigned, we should reset it
code = code.replace(
  "console.error('Error initializing deepgram/recording', err);",
  "deepgramSocketRef.current = null;\n        console.error('Error initializing deepgram/recording', err);"
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Fixed race condition');
