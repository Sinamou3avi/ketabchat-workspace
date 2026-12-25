const { loadConfig } = require('./config');
const createApp = require('./app');

const { port: PORT } = loadConfig();
const app = createApp();

app.listen(PORT, () => {
  console.log(`\n✦ کتابچت سرور آماده است`);
  console.log(`  → http://localhost:${PORT}`);
  console.log(`  → API: http://localhost:${PORT}/api/books\n`);
});
