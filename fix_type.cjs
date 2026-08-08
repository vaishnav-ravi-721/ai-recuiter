const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "deepgramSocketRef.current = 'pending';",
  "deepgramSocketRef.current = {} as WebSocket;"
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
