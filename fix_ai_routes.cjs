const fs = require('fs');

let aiCode = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

aiCode = aiCode.replace(
  /dgClient\.listen\.v1\.media\.transcribeUrl\([\s\S]*?\)\.then/,
  `dgClient.listen.v1.media.transcribeUrl(
            { url: recordingUrl, model: 'nova-3', language: 'multi', smart_format: true, punctuate: true, diarize: true, utterances: true }
          ).then`
);

aiCode = aiCode.replace(
  "const transcriptData = response.result;",
  "const transcriptData = response.result || response;"
);

fs.writeFileSync('server/routes/aiRoutes.ts', aiCode);
