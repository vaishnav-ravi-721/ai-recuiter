const fs = require('fs');
let code = fs.readFileSync('server/services/aiService.ts', 'utf8');

// I will just replace the whole transliterateHinglish function using a regex
const fnRegex = /export async function transliterateHinglish[\s\S]*?\} catch \(e\) \{[\s\S]*?return text;\n    \}\n\}/;

const newFn = `export async function transliterateHinglish(text: string) {
    if (!text || text.trim().length === 0) return text;
    
    // Quick heuristic: check if contains any Devanagari characters
    const hasDevanagari = /[\\u0900-\\u097F]/.test(text);
    if (!hasDevanagari) return text; // skip Gemini call if no Hindi characters
    
    const ai = getGeminiClient();
    const prompt = \`You are a real-time audio transcript processor for an Indian AI Recruitment application. Your input data comes from a Deepgram Multilingual live audio stream, which captures Hindi phrases in Devanagari script alongside standard English text.

Execute these steps sequentially on the incoming raw text:

STEP 1: ROMANIZATION & TRANSLITERATION
- Identify any phrases or words written in Devanagari script (e.g., "क्या करते हो", "कहाँ से हो", "मैं पुणे से हूँ").
- Transliterate those Devanagari words into phonetic, Latin-script Hinglish (e.g., "kya karte ho", "kaha se ho", "main Pune se hoon").
- Crucial: Do NOT translate the words to English. Change the script style from Devanagari characters to English characters. 
- Keep all native English words untouched (e.g., "application context", "developer", "framework").

STEP 2: TEXT CLEANING
- Strip out heavy conversational filler words (e.g., "um", "uh", "like", "yaaar", "you know").
- Automatically correct any common phonetic misspellings of technical terms using context clues (e.g., if it reads "view js", change it to "Vue.js").

Input text: "\${text}"\`;

    try {
        const response = await generateContentWithFallback(ai, [{text: prompt}], {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    original_raw_text: { type: Type.STRING },
                    standardized_hinglish: { type: Type.STRING }
                },
                required: ['standardized_hinglish']
            }
        });
        const result = JSON.parse(response.text || '{}');
        return result.standardized_hinglish || text;
    } catch (e) {
        console.error('Error transliterating:', e);
        return text;
    }
}`;

if (fnRegex.test(code)) {
    code = code.replace(fnRegex, newFn);
    fs.writeFileSync('server/services/aiService.ts', code);
    console.log('Replaced');
} else {
    console.log('Not found');
}
