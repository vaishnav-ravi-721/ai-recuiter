sed -i 's/attempt++;/await new Promise(r => setTimeout(r, 1500));\n    attempt++;/' server/services/aiService.ts
