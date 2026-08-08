const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function test() {
  const live = await dg.listen.v1.connect({ model: 'nova-3' });
  console.log(typeof live, live.on ? 'has on' : 'no on');
  live.disconnect();
}
test();
