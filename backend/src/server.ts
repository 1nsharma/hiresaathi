import { env } from './config/env.js';
import { createApp } from './app.js';

const { app, db } = createApp();

const server = app.listen(env.port, () => {
  console.log(`HireSaathi local server running at http://localhost:${env.port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
