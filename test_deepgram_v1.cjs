const { DeepgramClient } = require('@deepgram/sdk');
const client = new DeepgramClient({ apiKey: 'dummy' });
async function run() {
  const connection = await client.listen.v1.connect({
    model: 'nova-3',
    language: 'multi',
    smart_format: true,
    endpointing: 300
  });
  console.log('connection readyState:', connection.readyState);
  console.log('connection.connect is function:', typeof connection.connect);
  console.log('connection.send is function:', typeof connection.send);
}
run();
