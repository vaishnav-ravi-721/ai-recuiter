const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
async function test() {
  const live = await dg.listen.v1.connect({ model: 'nova-3' });
  live.on('open', () => console.log('OPEN event fired after await!'));
  setTimeout(() => process.exit(0), 3000);
}
test();
