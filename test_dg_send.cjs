const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
dg.listen.v1.connect({ model: 'nova-3' }).then(live => {
  console.log(Object.keys(live));
  console.log(typeof live.send, typeof live.sendMedia, typeof live.sendAudio);
  live.disconnect();
});
