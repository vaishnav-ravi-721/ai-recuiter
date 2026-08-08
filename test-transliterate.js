fetch('http://localhost:3000/api/gemini/transliterate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'React एक state hook है' })
}).then(res => res.json()).then(console.log).catch(console.error);
