const test = require('node:test');
const assert = require('node:assert/strict');
const { closePool, getPool } = require('../db/pool');

test('PostgreSQL connection pool executes a connectivity query', {
  skip: !process.env.DATABASE_URL
}, async () => {
  try {
    const result = await getPool().query('SELECT 1 AS connected');
    assert.equal(result.rows[0].connected, 1);
  } finally {
    await closePool();
  }
});
