const { DeepgramClient } = require('@deepgram/sdk');
const dg = new DeepgramClient({ apiKey: 'test' });
console.log('listen keys:', Object.keys(dg.listen));
console.log('v1 keys:', Object.keys(dg.listen.v1));
