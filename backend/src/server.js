const { app } = require('./app');
const { env } = require('./config/env');
const { pingDb } = require('./config/db');

async function start() {
  await pingDb();
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});

