const { getPool } = require('../db/pool');

function mapMessage(row) {
  return {
    role: row.role,
    content: row.content,
    at: row.created_at.toISOString()
  };
}

async function createSession(client, sessionId, tokenHash) {
  await client.query(
    'INSERT INTO chat_sessions (id, session_token_hash) VALUES ($1, $2)',
    [sessionId, tokenHash]
  );
}

async function findSessionIdByTokenHash(client, tokenHash) {
  const result = await client.query(
    'SELECT id FROM chat_sessions WHERE session_token_hash = $1 FOR UPDATE',
    [tokenHash]
  );
  return result.rows[0]?.id ?? null;
}

async function insertMessage(client, sessionId, role, content) {
  await client.query(
    'INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)',
    [sessionId, role, content]
  );
}

async function touchSession(client, sessionId) {
  await client.query(
    'UPDATE chat_sessions SET updated_at = now() WHERE id = $1',
    [sessionId]
  );
}

async function listMessages(client, sessionId) {
  const result = await client.query(
    'SELECT role, content, created_at FROM chat_messages WHERE session_id = $1 ORDER BY id',
    [sessionId]
  );
  return result.rows.map(mapMessage);
}

async function listMessagesByTokenHash(tokenHash) {
  const result = await getPool().query(`
    SELECT
      s.id AS session_id,
      m.id,
      m.role,
      m.content,
      m.created_at
    FROM chat_sessions s
    LEFT JOIN chat_messages m ON m.session_id = s.id
    WHERE s.session_token_hash = $1
    ORDER BY m.id
  `, [tokenHash]);

  if (!result.rows.length) return null;
  return result.rows.filter(row => row.id !== null).map(mapMessage);
}

async function deleteSessionByTokenHash(tokenHash) {
  const result = await getPool().query(
    'DELETE FROM chat_sessions WHERE session_token_hash = $1 RETURNING id',
    [tokenHash]
  );
  return result.rows[0] ?? null;
}

module.exports = {
  createSession,
  deleteSessionByTokenHash,
  findSessionIdByTokenHash,
  insertMessage,
  listMessages,
  listMessagesByTokenHash,
  touchSession
};
