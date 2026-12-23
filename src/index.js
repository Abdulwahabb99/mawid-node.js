require('dotenv/config');
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Comma-separated list, e.g. CORS_ORIGINS=http://localhost:5173,https://mawid.app
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (Postman, curl, server-to-server) are allowed
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true, // let the browser send/receive the session cookie
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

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
