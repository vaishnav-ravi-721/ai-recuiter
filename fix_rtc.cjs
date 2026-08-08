const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

// Remove deepgramSocketRef completely
code = code.replace(/const deepgramSocketRef = useRef<WebSocket \| null>\(null\);\n/g, "");
code = code.replace(/deepgramSocketRef\.current\?\.close\(\);\n/g, "");
code = code.replace(/if \(!localStream \|\| !remoteStream \|\| deepgramSocketRef\.current\) return;\n    deepgramSocketRef\.current = \{\} as WebSocket;\n/g, "if (!localStream || !remoteStream || mediaRecorderRef.current) return;\n");

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
console.log('Fixed useWebRTC.ts');
