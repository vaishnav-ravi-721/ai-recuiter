const fs = require('fs');

let code = fs.readFileSync('server/routes/candidateRoutes.ts', 'utf8');

code = code.replace(/const interview = candidate\.interviews\.find\(\(i\) => i\._id/g, "const interview = candidate.interviews.find((i: any) => i._id");
code = code.replace(/candidate\.interviews = candidate\.interviews\.filter\(\(i\) => !i\._id/g, "candidate.interviews = candidate.interviews.filter((i: any) => !i._id");

fs.writeFileSync('server/routes/candidateRoutes.ts', code);
