const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');
code = code.replace(
  "const PORT = 3000;",
  "const PORT = 3000;\napp.use((req, res, next) => { console.log('Incoming request:', req.method, req.url); next(); });"
);
fs.writeFileSync('server/index.ts', code);
