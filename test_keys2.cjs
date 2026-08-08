const { DeepgramClient } = require('@deepgram/sdk');
const dg = new DeepgramClient({ apiKey: 'test' });
console.log('listen proto:', Object.getOwnPropertyNames(Object.getPrototypeOf(dg.listen)));
console.log('v1 proto:', Object.getOwnPropertyNames(Object.getPrototypeOf(dg.listen.v1)));
