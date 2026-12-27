const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { closePool, getPool } = require('../db/pool');

const backendDirectory = path.resolve(__dirname, '..');
const migrationCli = path.join(backendDirectory, 'node_modules', 'node-pg-migrate', 'bin', 'node-pg-migrate.js');
const schemaTables = [
  'authors',
  'book_authors',
  'book_categories',
  'book_tags',
  'books',
  'categories',
  'chat_messages',
  'chat_sessions',
  'tags'
];

function runMigration(direction) {
  execFileSync(process.execPath, [migrationCli, direction, '-m', 'migrations'], {
    cwd: backendDirectory,
    env: process.env,
    stdio: 'pipe'
  });
}

async function assertSchemaExists(expected) {
  const result = await getPool().query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ANY($1::text[]) ORDER BY table_name",
    [schemaTables]
  );
  const actual = result.rows.map(row => row.table_name);
  assert.deepEqual(actual, expected ? schemaTables : []);
}

test('core schema migration supports up, down, and re-apply', {
  skip: !process.env.DATABASE_URL
}, async () => {
  try {
    runMigration('up');
    await assertSchemaExists(true);

    runMigration('down');
    await assertSchemaExists(false);

    runMigration('up');
    await assertSchemaExists(true);
  } finally {
    await closePool();
  }
});
