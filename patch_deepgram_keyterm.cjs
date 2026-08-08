const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "map(k => \`keywords=\${encodeURIComponent(k)}\`).join('&')",
  "map(k => \`keyterm=\${encodeURIComponent(k)}\`).join('&')"
);

fs.writeFileSync('server/index.ts', code);
