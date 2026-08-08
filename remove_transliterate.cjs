const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

// Find the transliterateHinglish function and delete it
const targetRegex = /async function transliterateHinglish[\s\S]*?return text;\n  \}\n\}/;
code = code.replace(targetRegex, '');

// Also remove the GoogleGenAI import if it's unused, but it might be used for other things (like AI analysis).
// Wait, the analysis is in the /api/gemini route, so the main server/index.ts might not need GoogleGenAI for transcription anymore.
fs.writeFileSync('server/index.ts', code);
