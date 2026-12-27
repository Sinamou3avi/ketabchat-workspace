const test = require('node:test');
const assert = require('node:assert/strict');
const { loadDatabaseConfig } = require('../db/config');

const validEnv = { DATABASE_URL: 'postgres://user:password@localhost:5432/ketabchat' };

test('database configuration applies bounded pool defaults', () => {
  assert.deepEqual(loadDatabaseConfig(validEnv), {
    connectionString: validEnv.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: false
  });
});

test('database configuration accepts explicit pool and TLS settings', () => {
  assert.deepEqual(loadDatabaseConfig({
    ...validEnv, DATABASE_POOL_MAX: '5', DATABASE_IDLE_TIMEOUT_MS: '10000',
    DATABASE_CONNECTION_TIMEOUT_MS: '3000', DATABASE_SSL: 'true'
  }), {
    connectionString: validEnv.DATABASE_URL, max: 5, idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 3000, ssl: { rejectUnauthorized: true }
  });
});

test('database configuration rejects missing or non-PostgreSQL URLs', () => {
  assert.throws(() => loadDatabaseConfig({}), /DATABASE_URL is required/);
  assert.throws(() => loadDatabaseConfig({ DATABASE_URL: 'mysql://localhost/db' }), /PostgreSQL connection URL/);
  assert.throws(() => loadDatabaseConfig({ DATABASE_URL: 'not-a-url' }), /PostgreSQL connection URL/);
});

test('database configuration rejects invalid pool bounds and timeout values', () => {
  assert.throws(() => loadDatabaseConfig({ ...validEnv, DATABASE_POOL_MAX: '0' }), /DATABASE_POOL_MAX/);
  assert.throws(() => loadDatabaseConfig({ ...validEnv, DATABASE_POOL_MAX: '21' }), /DATABASE_POOL_MAX/);
  assert.throws(() => loadDatabaseConfig({ ...validEnv, DATABASE_IDLE_TIMEOUT_MS: '500' }), /DATABASE_IDLE_TIMEOUT_MS/);
  assert.throws(() => loadDatabaseConfig({ ...validEnv, DATABASE_CONNECTION_TIMEOUT_MS: 'abc' }), /DATABASE_CONNECTION_TIMEOUT_MS/);
});

test('database configuration rejects ambiguous TLS booleans', () => {
  assert.throws(() => loadDatabaseConfig({ ...validEnv, DATABASE_SSL: 'yes' }), /DATABASE_SSL/);
});
