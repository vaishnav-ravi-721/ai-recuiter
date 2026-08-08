require('dotenv').config();
const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function run() {
  const connection = await client.listen.v1.connect({
    model: 'nova-3',
    language: 'multi',
    smart_format: true
  });
  
  connection.on('open', () => {
    console.log('multi open. readyState:', connection.readyState);
    const buf = Buffer.alloc(10);
    try {
      connection.sendMedia(buf);
      console.log('sendMedia worked');
    } catch(e) { console.error('sendMedia err', e.message); }
    try {
      connection.socket.send(buf);
      console.log('socket.send worked');
    } catch(e) { console.error('socket.send err', e.message); }
  });
  
  connection.connect();
  setTimeout(() => process.exit(0), 3000);
}
run();
