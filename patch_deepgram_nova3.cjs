const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "model=nova-2&language=en-IN",
  "model=nova-3&language=en-IN"
);

fs.writeFileSync('server/index.ts', code);
