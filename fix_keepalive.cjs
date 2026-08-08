const fs = require('fs');

let indexCode = fs.readFileSync('server/index.ts', 'utf8');

indexCode = indexCode.replace(
  /if \(live\.readyState === 1 \/\* OPEN \*\/\) \{\s+live\.keepAlive\(\);\s+\}/,
  `if (live.getReadyState() === 1 /* OPEN */) {
                  live.keepAlive(); // Wait, getReadyState() exists?
                }`
);

fs.writeFileSync('server/index.ts', indexCode);
