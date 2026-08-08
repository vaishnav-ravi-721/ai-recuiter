const { DeepgramClient } = require('@deepgram/sdk');
const deepgram = new DeepgramClient({ apiKey: 'dummy' });
async function run() {
  const live = deepgram.listen.live({ model: 'nova-3' });
  try {
    live.sendKeepAlive();
    console.log('sendKeepAlive worked');
  } catch(e) {
    console.log('sendKeepAlive failed:', e.message);
  }
}
run();
