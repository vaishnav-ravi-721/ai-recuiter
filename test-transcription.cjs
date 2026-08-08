fetch('http://localhost:3000/api/gemini/analyze-transcript-block', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ transcriptBlock: [{ speaker: "user", text: "Hello", isSpeechFinal: true }] })
})
.then(res => res.json())
.then(console.log)
.catch(console.error);
