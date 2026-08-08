const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

// Replace live.readyState with live.getReadyState()
code = code.replace(/live\.readyState === 1/g, "live.getReadyState() === 1");

fs.writeFileSync('server/index.ts', code);
