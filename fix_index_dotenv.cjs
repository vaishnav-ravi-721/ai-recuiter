const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');
code = code.replace("import express from 'express';", "import dotenv from 'dotenv';\ndotenv.config();\nimport express from 'express';");
code = code.replace("import dotenv from 'dotenv';\n", ""); // remove the other one
code = code.replace("dotenv.config();\n", ""); // remove the other one
fs.writeFileSync('server/index.ts', code);
console.log('Fixed index.ts dotenv');
