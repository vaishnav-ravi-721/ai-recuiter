const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "import { DeepgramClient, LiveTranscriptionEvents } from '@deepgram/sdk';",
  "import { DeepgramClient } from '@deepgram/sdk';"
);
code = code.replace(/LiveTranscriptionEvents\.Open/g, "'open'");
code = code.replace(/LiveTranscriptionEvents\.Transcript/g, "'message'");
code = code.replace(/LiveTranscriptionEvents\.UtteranceEnd/g, "'message'"); // Wait, how do utterance end events work? It's just a message with type UtteranceEnd. But we handled it inside the 'message' event originally!
// Ah wait! I replaced 'message' with 'LiveTranscriptionEvents.Transcript'! Let's just restore the entire 'message' listener!

fs.writeFileSync('server/index.ts', code);
