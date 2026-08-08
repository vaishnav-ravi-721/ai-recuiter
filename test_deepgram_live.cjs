const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ token: process.env.DEEPGRAM_API_KEY });
console.log('listen keys', Object.keys(client.listen));
