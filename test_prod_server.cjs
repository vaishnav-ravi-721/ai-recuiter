const express = require('express');
const app = express();
app.get('*', (req, res) => res.send('catchall'));
app.listen(3001, () => {
  require('child_process').exec('curl -s http://localhost:3001/candidate-interview/123', (err, stdout) => {
    console.log('Result:', stdout);
    process.exit(0);
  });
});
