const fs = require('fs');
let code = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

code = code.replace(
  "res.json({ success: true, key: process.env.DEEPGRAM_API_KEY });",
  `const fetch = (await import('node-fetch')).default;
    const response = await fetch('https://api.deepgram.com/v1/projects/50a7b4ae-e333-4829-ae3c-f994a45e14de/keys', {
      method: 'POST',
      headers: {
        'Authorization': \`Token \${process.env.DEEPGRAM_API_KEY}\`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        comment: 'Temporary Token for Browser',
        scopes: ['usage:write'],
        time_to_live_in_seconds: 3600
      })
    });
    if (!response.ok) {
      throw new Error('Failed to generate temporary Deepgram token');
    }
    const data = await response.json();
    res.json({ success: true, key: data.key });`
);

fs.writeFileSync('server/routes/aiRoutes.ts', code);
console.log('Fixed Deepgram Token Generation');
