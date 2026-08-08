const fs = require('fs');
let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

code = code.replace("resumeContentType?: string;\\\\n  recordingUrl?: string;\\\\n  transcription?: any;", "resumeContentType?: string;\\n  recordingUrl?: string;\\n  transcription?: any;");

fs.writeFileSync('src/pages/Candidates.tsx', code);
