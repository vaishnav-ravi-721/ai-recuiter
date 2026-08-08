const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(/if \(!localStream \|\| !remoteStream \|\| deepgramSocketRef\.current\) return;\n    deepgramSocketRef\.current = \{\} as WebSocket;\n/g, "if (!localStream || !remoteStream) return;\n");

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Fixed useWebRTC.ts 2');
