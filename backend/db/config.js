const DEFAULT_POOL_MAX = 10;
const MAX_POOL_MAX = 20;
const DEFAULT_IDLE_TIMEOUT_MS = 30000;
const DEFAULT_CONNECTION_TIMEOUT_MS = 5000;

function readInteger(env, key, fallback, min, max) {
  const raw = env[key] ?? String(fallback);
  if (!/^\d+$/.test(String(raw))) throw new Error(`Invalid ${key}: expected an integer between ${min} and ${max}`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(`Invalid ${key}: expected an integer between ${min} and ${max}`);
  return value;
}

function readBoolean(env, key, fallback) {
  const raw = env[key];
  if (raw === undefined) return fallback;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  throw new Error(`Invalid ${key}: expected true or false`);
}

function loadDatabaseConfig(env = process.env) {
  const connectionString = env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required to connect to PostgreSQL');
  let parsedUrl;
  try { parsedUrl = new URL(connectionString); } catch {
    throw new Error('Invalid DATABASE_URL: expected a PostgreSQL connection URL');
  }
  if (!['postgres:', 'postgresql:'].includes(parsedUrl.protocol)) throw new Error('Invalid DATABASE_URL: expected a PostgreSQL connection URL');
  const sslEnabled = readBoolean(env, 'DATABASE_SSL', false);
  const rejectUnauthorized = readBoolean(env, 'DATABASE_SSL_REJECT_UNAUTHORIZED', true);
  return Object.freeze({
    connectionString,
    max: readInteger(env, 'DATABASE_POOL_MAX', DEFAULT_POOL_MAX, 1, MAX_POOL_MAX),
    idleTimeoutMillis: readInteger(env, 'DATABASE_IDLE_TIMEOUT_MS', DEFAULT_IDLE_TIMEOUT_MS, 1000, 300000),
    connectionTimeoutMillis: readInteger(env, 'DATABASE_CONNECTION_TIMEOUT_MS', DEFAULT_CONNECTION_TIMEOUT_MS, 1000, 60000),
    ssl: sslEnabled ? Object.freeze({ rejectUnauthorized }) : false
  });
}

module.exports = { loadDatabaseConfig };
