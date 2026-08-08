const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
let live = dg.listen.v1.connect({ model: 'nova-3' });
console.log(typeof live, live.then ? 'is promise' : 'not promise', live.on ? 'has on' : 'no on');
