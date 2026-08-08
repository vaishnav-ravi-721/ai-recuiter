const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');
code = code.replace("const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;", "const PORT = 3000;");
fs.writeFileSync('server/index.ts', code);
console.log('Fixed PORT to strict 3000');
