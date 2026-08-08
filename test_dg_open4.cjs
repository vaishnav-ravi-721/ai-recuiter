const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function test() {
  const live = await dg.listen.v1.connect({ model: 'nova-3' });
  console.log("Ready state?", live.readyState, typeof live.sendMedia, typeof live.sendKeepAlive);
  live.disconnect();
}
test();
