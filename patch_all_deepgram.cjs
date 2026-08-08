const fs = require('fs');

let indexCode = fs.readFileSync('server/index.ts', 'utf8');

indexCode = indexCode.replace(
  "const live = deepgram.listen.v1.connect({",
  "const live = await deepgram.listen.v1.connect({"
);

indexCode = indexCode.replace(/smart_format: true/g, 'smart_format: "true"');
indexCode = indexCode.replace(/punctuate: true/g, 'punctuate: "true"');
indexCode = indexCode.replace(/interim_results: true/g, 'interim_results: "true"');
indexCode = indexCode.replace(/vad_events: true/g, 'vad_events: "true"');
indexCode = indexCode.replace(/endpointing: 500/g, 'endpointing: "500"');

fs.writeFileSync('server/index.ts', indexCode);

let aiCode = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

aiCode = aiCode.replace(
  "dgClient.listen.prerecorded.transcribeUrl(",
  "dgClient.listen.v1.media.transcribeUrl("
);

fs.writeFileSync('server/routes/aiRoutes.ts', aiCode);
