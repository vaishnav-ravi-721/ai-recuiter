const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function test() {
  const live = await dg.listen.v1.connect({ model: 'nova-3' });
  console.log("Ready state right after await:", live.getReadyState ? live.getReadyState() : live.readyState);
  setTimeout(() => {
    console.log("Ready state after 1s:", live.getReadyState ? live.getReadyState() : live.readyState);
  }, 1000);
}
test();
