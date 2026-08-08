const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
const live = dg.listen.v1.live({ model: 'nova-3' });
console.log(typeof live, live.on ? 'has on' : 'no on');

const liveConnect = dg.listen.v1.connect({ model: 'nova-3' });
console.log(typeof liveConnect, liveConnect.then ? 'is promise' : 'not promise', liveConnect.on ? 'has on' : 'no on');
