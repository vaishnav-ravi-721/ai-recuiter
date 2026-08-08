const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(/dgSocket\?.readyState/g, "dgSocket?.getReadyState()");
code = code.replace(/dgSocket\.readyState === 1/g, "dgSocket.getReadyState() === 1");
code = code.replace(/dgSocket\.sendMedia \? dgSocket\.sendMedia\(chunk\) : dgSocket\.send\(chunk\);/g, "dgSocket.send(chunk);");

fs.writeFileSync('server/index.ts', code);
