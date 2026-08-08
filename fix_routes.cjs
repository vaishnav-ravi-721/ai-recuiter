const fs = require('fs');
let code = fs.readFileSync('server/routes/candidateRoutes.ts', 'utf8');

code = code.replace(
  'const candidateData = JSON.parse(response.text || "{}");',
  `let aiText = response.text || "{}";
    const jsonMatch = aiText.match(/\\{[\\s\\S]*\\}/);
    if (jsonMatch) {
      aiText = jsonMatch[0];
    }
    const candidateData = JSON.parse(aiText);`
);

fs.writeFileSync('server/routes/candidateRoutes.ts', code);
