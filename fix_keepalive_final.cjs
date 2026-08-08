const fs = require('fs');

let indexCode = fs.readFileSync('server/index.ts', 'utf8');

indexCode = indexCode.replace(
  /if \(live\.getReadyState\(\) === 1 \/\* OPEN \*\/\) \{\s+live\.keepAlive\(\); \/\/ Wait, getReadyState\(\) exists\?\s+\}/,
  `if (live.getReadyState() === 1 /* OPEN */) {
                  live.sendKeepAlive({ type: "KeepAlive" }); 
                }`
);

fs.writeFileSync('server/index.ts', indexCode);
