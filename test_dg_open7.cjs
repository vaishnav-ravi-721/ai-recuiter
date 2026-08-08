const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function test() {
  const live = await dg.listen.v1.connect({ model: 'nova-3' });
  live.on('error', (e) => console.log('ERROR:', e));
  live.on('close', (e) => console.log('CLOSE:', e));
  live.on('open', () => console.log('OPEN'));
  console.log("Ready state right after await:", live.readyState);
  
  try {
    await live.waitForOpen();
    console.log("Ready state after waitForOpen:", live.readyState);
  } catch(e) {
    console.error("waitForOpen error:", e);
  }
}
test();
