const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

code = code.replace(
  "wss://api.deepgram.com/v1/listen?model=nova-2&language=en-IN&smart_format=true&keepalive=true",
  "wss://api.deepgram.com/v1/listen?model=nova-2&language=en-IN&smart_format=true&keepalive=true&endpointing=300"
);

code = code.replace(
  "if (message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {",
  "if (message.is_final && message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {"
);

fs.writeFileSync('server/index.ts', code);
