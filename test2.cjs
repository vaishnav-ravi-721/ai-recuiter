const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
ai.models.generateContent({
  model: 'gemini-3.5-flash',
  contents: [{ text: "Hello" }, { inlineData: { mimeType: 'application/pdf', data: '123' } }]
}).then(r => console.log(r)).catch(e => console.error(e));
