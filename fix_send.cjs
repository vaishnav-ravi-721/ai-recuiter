const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(/live\.sendMedia\(c\)/g, "live.send(c)");
fs.writeFileSync('server/index.ts', code);
