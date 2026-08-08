const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
const live = dg.listen.v1.live({ model: 'nova-3' });
console.log('live method?', live);
