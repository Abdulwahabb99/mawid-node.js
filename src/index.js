require('dotenv/config');
const express = require('express');

const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Vercel imports the app, so only listen when run directly
if (require.main === module) {
  app.listen(port, (listenError) => {
    if (listenError) throw listenError;
    console.log(`Example app listening on port ${port}`);
  });
}

module.exports = app;
