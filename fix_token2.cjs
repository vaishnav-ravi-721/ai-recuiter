const fs = require('fs');
let code = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

code = code.replace(
  "const fetch = (await import('node-fetch')).default;",
  ""
);

fs.writeFileSync('server/routes/aiRoutes.ts', code);
console.log('Fixed Deepgram Token Generation 2');
