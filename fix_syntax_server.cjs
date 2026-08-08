const fs = require('fs');

const fixFile = (file) => {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/\\n/g, '\n');
  fs.writeFileSync(file, code);
};

fixFile('server/models/Candidate.ts');
fixFile('server/routes/aiRoutes.ts');
