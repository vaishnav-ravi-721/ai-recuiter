const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
dg.listen.v1.connect({ model: 'nova-3' }).then(live => {
  live.on('open', () => {
    console.log("Opened");
    setTimeout(() => live.disconnect(), 1000);
  });
  live.on('message', (data) => console.log('message', data.type));
  live.on('Results', (data) => console.log('Results', data.type));
  live.on('Transcript', (data) => console.log('Transcript', data.type));
  live.on('error', (e) => console.log('error', e));
  live.on('close', () => console.log('closed'));
  live.on('metadata', (data) => console.log('metadata', data.type));
});
