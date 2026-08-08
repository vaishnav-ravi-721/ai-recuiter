const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(/live\.send\(/g, "live.sendMedia(");
code = code.replace(/dgSocket\.getReadyState\(\)/g, "dgSocket.readyState");
code = code.replace(/dgSocket\.send\(/g, "dgSocket.sendMedia(");

fs.writeFileSync('server/index.ts', code);
