const fs = require('fs');

function updateModels(path) {
  if (!fs.existsSync(path)) return;
  let code = fs.readFileSync(path, 'utf8');
  code = code.replace(/const fallbackModels = \[[\s\S]*?\];/, "const fallbackModels = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.0-flash', 'gemini-1.5-flash'];");
  code = code.replace(/model: 'gemini-2\.0-flash'/g, "model: 'gemini-3.5-flash'");
  code = code.replace(/model: 'gemini-2\.5-flash'/g, "model: 'gemini-3.5-flash'");
  fs.writeFileSync(path, code);
}

updateModels('src/services/aiService.ts');
updateModels('server/services/aiService.ts');
console.log('Fixed models');
