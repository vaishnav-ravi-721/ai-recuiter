const fs = require('fs');
let code = fs.readFileSync('src/components/DeepgramTester.tsx', 'utf8');

code = code.replace("if (data.speechFinal) {", "if (data.isFinal) {");

fs.writeFileSync('src/components/DeepgramTester.tsx', code);
