const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const target = `dgSocket = live;`;
const replacement = `dgSocket = live;
          live.connect();`;

code = code.replace(target, replacement);
fs.writeFileSync('server/index.ts', code);
console.log('Patched');
