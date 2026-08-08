const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace("smart_format: true,", "smart_format: 'true' as any,");
code = code.replace("live.sendKeepAlive();", "live.sendKeepAlive({ type: 'KeepAlive' });");

fs.writeFileSync('server/index.ts', code);
console.log('Fixed TS errors');
