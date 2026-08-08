const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const img = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
ai.models.generateContent({
  model: 'gemini-3.5-flash',
  contents: [{ text: "Describe this" }, { inlineData: { mimeType: 'image/png', data: img } }]
}).then(r => console.log(r)).catch(e => console.error(e));
