const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "if (message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {",
  "if (message.is_final && message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {"
);

fs.writeFileSync('server/index.ts', code);
