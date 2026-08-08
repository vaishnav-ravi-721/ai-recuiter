require('dotenv').config();
const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function run() {
  const connection = await client.listen.v1.connect({
    model: 'nova-3',
    language: 'multi',
    smart_format: true
  });
  
  connection.on('open', () => console.log('multi open'));
  connection.on('error', (e) => console.error('multi error:', e));
  connection.on('message', (e) => console.log('message:', e.type));
  connection.on('close', () => console.log('closed'));
  
  console.log('connect function:', typeof connection.connect);
  connection.connect();
  
  setTimeout(() => process.exit(0), 3000);
}
run();
