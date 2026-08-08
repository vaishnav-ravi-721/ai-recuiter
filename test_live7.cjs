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
  });
  
  connection.connect();
  setTimeout(() => process.exit(0), 3000);
}
run();
