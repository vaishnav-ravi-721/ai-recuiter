require('dotenv').config();
const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function run() {
  const connection = client.listen.live({
    model: 'nova-3',
    language: 'multi',
    smart_format: true
  });
  
  connection.on('open', () => console.log('multi open'));
  connection.on('error', (e) => console.error('multi error:', e));
  
  // connection.connect();
  console.log('readyState:', connection.getReadyState());
  
  setTimeout(() => process.exit(0), 3000);
}
run();
