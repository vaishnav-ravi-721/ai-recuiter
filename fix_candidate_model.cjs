const fs = require('fs');
let code = fs.readFileSync('server/models/Candidate.ts', 'utf8');

code = code.replace("resumeContentType?: string;", "resumeContentType?: string;\\n  recordingUrl?: string;\\n  transcription?: any;");
code = code.replace("resumeContentType: { type: String },", "resumeContentType: { type: String },\\n    recordingUrl: { type: String },\\n    transcription: { type: Schema.Types.Mixed },");

fs.writeFileSync('server/models/Candidate.ts', code);
