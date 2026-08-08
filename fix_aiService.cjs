const fs = require('fs');
let code = fs.readFileSync('server/services/aiService.ts', 'utf8');

const replacement = `export async function generateContentWithFallback(ai: any, contents: any, config: any) {
  const modelsToTry = [
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-flash-latest'
  ];
  let lastError;
  let attempt = 1;
  const total = modelsToTry.length;
  
  const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('Model timeout after ' + ms + 'ms')), ms));

  for (const model of modelsToTry) {
    try {
      console.log(\`Checking model \${attempt}/\${total}: \${model}\`);
      const startTime = Date.now();
      
      const res = await Promise.race([
        ai.models.generateContent({ model, contents, config }),
        timeout(20000) // 20 seconds timeout per model
      ]);
      
      console.log(\`Model \${model} succeeded in \${Date.now() - startTime}ms\`);
      return res;
    } catch (e) {
      console.warn(\`Model \${model} failed, trying next fallback...\`, e.message);
      lastError = e;
    }
    attempt++;
  }
`;

code = code.replace(/export async function generateContentWithFallback\([\s\S]*?attempt\+\+;\n  \}/, replacement);

fs.writeFileSync('server/services/aiService.ts', code);
