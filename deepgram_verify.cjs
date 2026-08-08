const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

if (code.includes('createClient')) {
  console.log('Error: createClient is still used');
} else {
  console.log('Success: createClient not used');
}

if (code.includes('language: \'multi\'')) {
  console.log('Success: language multi used');
}

