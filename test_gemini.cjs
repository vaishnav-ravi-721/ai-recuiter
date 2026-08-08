const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const models = ['gemini-2.0-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
          model,
          contents: 'Hello',
      });
      console.log(`${model} works:`, response.text);
    } catch (err) {
      console.error(`${model} error:`, err.status || err.message);
    }
  }
}
test();
