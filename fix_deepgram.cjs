const fs = require('fs');
let indexCode = fs.readFileSync('server/index.ts', 'utf8');

indexCode = indexCode.replace(
  "const live = deepgram.listen.live({",
  "const live = deepgram.listen.v1.connect({"
);

fs.writeFileSync('server/index.ts', indexCode);

let aiRoutesCode = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');
aiRoutesCode = aiRoutesCode.replace(
  "const response = await deepgram.listen.prerecorded(",
  "const response = await deepgram.listen.v1.media.transcribeFile("
);
fs.writeFileSync('server/routes/aiRoutes.ts', aiRoutesCode);
