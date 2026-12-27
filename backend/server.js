const { loadConfig } = require('./config');
const { closePool } = require('./db/pool');
const createApp = require('./app');

const { port: PORT } = loadConfig();
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(`\n✦ کتابچت سرور آماده است`);
  console.log(`  → http://localhost:${PORT}`);
  console.log(`  → API: http://localhost:${PORT}/api/books\n`);
});

let shuttingDown = false;
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(async () => {
    try {
      await closePool();
    } catch {
      console.error('Failed to close PostgreSQL connection pool cleanly');
      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
