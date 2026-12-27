const { Pool } = require('pg');
const { loadDatabaseConfig } = require('./config');

let sharedPool;

function createPool(config) {
  const pool = new Pool(config);
  pool.on('error', () => {
    // Do not log connection details or application data from idle-client errors.
    console.error('Unexpected error from an idle PostgreSQL client');
  });
  return pool;
}

function getPool(env = process.env) {
  if (!sharedPool) sharedPool = createPool(loadDatabaseConfig(env));
  return sharedPool;
}

async function closePool() {
  if (!sharedPool) return;
  const pool = sharedPool;
  sharedPool = undefined;
  await pool.end();
}

module.exports = { closePool, createPool, getPool };
