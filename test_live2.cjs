const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ apiKey: 'dummy' });
const live = client.listen.v1.connect({
  model: 'nova-3',
  language: 'multi',
  smart_format: true,
  endpointing: 300
});
console.log('live is promise?', live instanceof Promise);
