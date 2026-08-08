const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "if (message.is_final && message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {",
  "if (message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {"
);

code = code.replace(
  "if (result && dgRoomId && dgUserId) {",
  "if (result && result.trim().length > 0 && dgRoomId && dgUserId) {"
);

fs.writeFileSync('server/index.ts', code);
