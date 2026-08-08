require('dotenv').config();
const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function run() {
  const connection = await client.listen.v1.connect({
    model: 'nova-2',
    language: 'multi',
    smart_format: true
  });
  console.log('readyState:', connection.readyState);
  connection.on('error', (e) => console.error('error:', e));
  connection.on('open', () => console.log('open'));
  connection.on('close', () => console.log('closed'));
  
  setTimeout(() => console.log('done waiting'), 2000);
}
run();
