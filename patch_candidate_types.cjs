const fs = require('fs');

let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

const t = `  resumeUrl?: string;
  recordingUrl?: string;
  transcription?: any;`;

const n = `  resumeUrl?: string;
  recordingUrl?: string;
  transcription?: any;
  interviews?: { _id?: string, title?: string, recordingUrl: string, transcription?: any, createdAt?: string }[];`;

code = code.replace(t, n);

// Check if replacement happened
if (!code.includes('interviews?:')) {
  console.error("Replacement failed!");
} else {
  fs.writeFileSync('src/pages/Candidates.tsx', code);
}
