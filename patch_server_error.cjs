const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "live.on('error', (err) => {",
  "live.on('error', (err) => {\n            if (err.message && err.message.includes('WebSocket was closed before the connection was established')) return;"
);

fs.writeFileSync('server/index.ts', code);
