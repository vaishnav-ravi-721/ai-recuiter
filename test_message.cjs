const message = {
  is_final: true,
  channel: {
    alternatives: [{ transcript: 'Hello there' }]
  }
};
if (message.is_final && message.channel && message.channel.alternatives && message.channel.alternatives.length > 0) {
  console.log('Test passed!');
} else {
  console.log('Test failed!');
}
