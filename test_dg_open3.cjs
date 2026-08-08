const { DeepgramClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const dg = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
const live = dg.listen.live({ model: 'nova-3' });
live.on('open', () => console.log('OPEN fired'));
setTimeout(() => process.exit(0), 2000);
