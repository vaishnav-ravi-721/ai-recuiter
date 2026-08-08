const dg = require('@deepgram/sdk');
console.log(Object.keys(dg));
if (dg.DeepgramClient) {
  const client = new dg.DeepgramClient();
  console.log('client keys', Object.keys(client));
} else {
  const client = new dg.Deepgram();
  console.log('client keys', Object.keys(client));
}
