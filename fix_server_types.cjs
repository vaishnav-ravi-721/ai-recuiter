const fs = require('fs');

let indexTs = fs.readFileSync('server/index.ts', 'utf8');
indexTs = indexTs.replace(/smart_format: true/g, 'smart_format: "true"');
indexTs = indexTs.replace(/punctuate: true/g, 'punctuate: "true"');
indexTs = indexTs.replace(/interim_results: true/g, 'interim_results: "true"');
indexTs = indexTs.replace(/vad_events: true/g, 'vad_events: "true"');
indexTs = indexTs.replace(/endpointing: 500/g, 'endpointing: "500"');
indexTs = indexTs.replace(/utterance_end_ms: 2000/g, 'utterance_end_ms: "2000"');
fs.writeFileSync('server/index.ts', indexTs);

let aiRoutes = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');
aiRoutes = aiRoutes.replace(/import { createClient as createDeepgramClient } from '@deepgram\/sdk';/g, 'import { DeepgramClient } from "@deepgram/sdk";');
aiRoutes = aiRoutes.replace(/const dgClient = createDeepgramClient\(dgKey\);/g, 'const dgClient = new DeepgramClient({ apiKey: dgKey });');
aiRoutes = aiRoutes.replace(/smart_format: true/g, 'smart_format: "true"');
aiRoutes = aiRoutes.replace(/punctuate: true/g, 'punctuate: "true"');
aiRoutes = aiRoutes.replace(/diarize: true/g, 'diarize: "true"');
aiRoutes = aiRoutes.replace(/utterances: true/g, 'utterances: "true"');

fs.writeFileSync('server/routes/aiRoutes.ts', aiRoutes);
