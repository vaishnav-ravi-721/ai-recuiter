const fs = require('fs');

let code = fs.readFileSync('server/models/Candidate.ts', 'utf8');

if (!code.includes('interviews?:')) {
  code = code.replace(
    "transcription?: any;",
    "transcription?: any;\n  interviews?: { title?: string, recordingUrl: string, transcription?: any, createdAt?: Date }[];"
  );
  code = code.replace(
    "transcription: { type: Schema.Types.Mixed },",
    "transcription: { type: Schema.Types.Mixed },\n    interviews: [{\n      title: String,\n      recordingUrl: String,\n      transcription: Schema.Types.Mixed,\n      createdAt: { type: Date, default: Date.now }\n    }],"
  );
  fs.writeFileSync('server/models/Candidate.ts', code);
}
