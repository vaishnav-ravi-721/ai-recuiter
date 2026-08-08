const { DeepgramClient } = require('@deepgram/sdk');
const dg = new DeepgramClient({ apiKey: 'test' });
console.log('createConnection:', dg.listen.v1.createConnection);
