const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function test() {
  const live = await dg.listen.v1.connect({ model: 'nova-3', smart_format: true });
  live.on('error', (e) => console.log('ERROR:', e));
  live.on('close', (e) => console.log('CLOSE:', e));
  console.log("Ready state right after await:", live.getReadyState ? live.getReadyState() : live.readyState);
}
test();
