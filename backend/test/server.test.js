const { createHash } = require('node:crypto');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const { closePool, getPool } = require('../db/pool');

const port = 3100 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;
const hasDatabase = Boolean(process.env.DATABASE_URL);
let server;

async function startServer() {
  server = spawn(process.execPath, ['server.js'], {
    cwd: __dirname + '/..',
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const child = server;
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error('Backend process exited before becoming ready');
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('Backend did not become ready within 10 seconds');
}

async function stopServer() {
  const child = server;
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit');
  child.kill('SIGTERM');
  await exited;
}

before(async () => {
  await startServer();
});

after(async () => {
  await stopServer();
  await closePool();
});

test('health endpoint returns an OK status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'ok');
});

test('categories endpoint returns the available database categories', { skip: !hasDatabase }, async () => {
  const response = await fetch(`${baseUrl}/api/categories`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.ok(body.data.includes('همه'));
  assert.ok(body.data.includes('داستان و رمان'));
  assert.ok(body.data.includes('روان‌شناسی'));
  assert.ok(body.data.includes('توسعه فردی'));
});

test('book catalogue returns all seeded books with the legacy response envelope', { skip: !hasDatabase }, async () => {
  const response = await fetch(`${baseUrl}/api/books`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(body.count, 6);
  assert.equal(body.data.length, body.count);
});

test('book detail preserves legacy fields and exposes many-to-many arrays', { skip: !hasDatabase }, async () => {
  const response = await fetch(`${baseUrl}/api/books/1`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(body.data.id, '1');
  assert.equal(body.data.author, 'شیوا مسعودی');
  assert.deepEqual(body.data.authors, ['شیوا مسعودی']);
  assert.equal(body.data.category, 'داستان و رمان');
  assert.deepEqual(body.data.categories, ['داستان و رمان']);
  assert.equal(body.data.price, 105000);
  assert.equal(body.data.priceFormatted, `${new Intl.NumberFormat('fa-IR').format(105000)} تومان`);
  assert.ok(body.data.tags.includes('رمان'));
  assert.equal(body.data.pages, 200);
});

test('book search filters across catalogue text', { skip: !hasDatabase }, async () => {
  const response = await fetch(`${baseUrl}/api/books?q=%D9%85%D9%84%D8%AA`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.count, 1);
  assert.ok(body.data.every(book => book.title.includes('ملت')));
});

test('book category filter supports many-to-many categories', { skip: !hasDatabase }, async () => {
  const category = encodeURIComponent('توسعه فردی');
  const response = await fetch(`${baseUrl}/api/books?category=${category}`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.count, 2);
  assert.ok(body.data.every(book => book.categories.includes('توسعه فردی')));
});

test('invalid search parameter types return a JSON 400 response', async () => {
  const response = await fetch(`${baseUrl}/api/books?q[]=ملت`);
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.success, false);
});

test('chat rejects missing and non-string messages', async () => {
  for (const payload of [{}, { message: 42 }, { message: '   ' }]) {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).success, false);
  }
});

test('chat history requires a valid bearer token', async () => {
  const missing = await fetch(`${baseUrl}/api/chat/history`);
  assert.equal(missing.status, 401);

  const malformed = await fetch(`${baseUrl}/api/chat/history`, {
    headers: { Authorization: 'Bearer not-a-token' }
  });
  assert.equal(malformed.status, 401);
});

test('malformed JSON receives a consistent JSON 400 response', async () => {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"message":'
  });
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.success, false);
});

test('guest chat persists, isolates, hashes tokens, and deletes messages by session', { skip: !hasDatabase }, async () => {
  let firstToken;
  let secondToken;
  let firstSessionId;

  try {
    const firstResponse = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'سلام' })
    });
    assert.equal(firstResponse.status, 200);
    const firstBody = await firstResponse.json();
    const firstCookie = firstResponse.headers.get('set-cookie') || '';
    firstToken = /ketabchat_session=([^;]+)/.exec(firstCookie)?.[1];
    assert.match(firstToken, /^[A-Za-z0-9_-]{43}$/);
    assert.match(firstCookie, /HttpOnly/i);
    assert.match(firstCookie, /SameSite=Lax/i);
    assert.equal(firstBody.sessionToken, undefined);
    const firstCookieHeader = `ketabchat_session=${firstToken}`;
    assert.equal(firstBody.history.length, 2);
    assert.equal(firstBody.history[0].role, 'user');
    assert.equal(firstBody.history[1].role, 'assistant');

    const tokenHash = createHash('sha256').update(firstToken, 'utf8').digest();
    assert.equal(tokenHash.length, 32);
    const stored = await getPool().query(
      'SELECT id, session_token_hash FROM chat_sessions WHERE session_token_hash = $1',
      [tokenHash]
    );
    assert.equal(stored.rows.length, 1);
    firstSessionId = stored.rows[0].id;
    assert.deepEqual(stored.rows[0].session_token_hash, tokenHash);

    const secondTurn = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        Authorization: `Bearer ${firstToken}`
      },
      body: JSON.stringify({ message: 'یک کتاب پیشنهاد بده' })
    });
    assert.equal(secondTurn.status, 200);
    const secondTurnBody = await secondTurn.json();
    assert.equal(secondTurnBody.sessionToken, undefined);
    assert.equal(secondTurnBody.history.length, 4);

    const firstHistory = await fetch(`${baseUrl}/api/chat/history`, {
      headers: { Cookie: firstCookieHeader }
    });
    assert.equal(firstHistory.status, 200);
    assert.match(firstHistory.headers.get('set-cookie') || '', /HttpOnly/i);
    assert.equal((await firstHistory.json()).data.length, 4);

    await stopServer();
    await startServer();
    const historyAfterRestart = await fetch(`${baseUrl}/api/chat/history`, {
      headers: { Cookie: firstCookieHeader }
    });
    assert.equal(historyAfterRestart.status, 200);
    assert.equal((await historyAfterRestart.json()).data.length, 4);

    const thirdTurnAfterRestart = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { Cookie: firstCookieHeader, 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'قیمت این کتاب چقدر است؟' })
    });
    assert.equal(thirdTurnAfterRestart.status, 200);
    assert.equal((await thirdTurnAfterRestart.json()).history.length, 6);

    const secondSessionResponse = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'درود' })
    });
    assert.equal(secondSessionResponse.status, 200);
    const secondSessionBody = await secondSessionResponse.json();
    const secondCookie = secondSessionResponse.headers.get('set-cookie') || '';
    secondToken = /ketabchat_session=([^;]+)/.exec(secondCookie)?.[1];
    assert.match(secondToken, /^[A-Za-z0-9_-]{43}$/);
    assert.notEqual(secondToken, firstToken);
    const secondCookieHeader = `ketabchat_session=${secondToken}`;
    assert.equal(secondSessionBody.history.length, 2);

    const firstHistoryAfterSecondSession = await fetch(`${baseUrl}/api/chat/history`, {
      headers: { Cookie: firstCookieHeader }
    });
    assert.equal((await firstHistoryAfterSecondSession.json()).data.length, 6);

    const secondHistory = await fetch(`${baseUrl}/api/chat/history`, {
      headers: { Cookie: secondCookieHeader }
    });
    assert.equal((await secondHistory.json()).data.length, 2);

    const deleted = await fetch(`${baseUrl}/api/chat/session`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${firstToken}` }
    });
    assert.equal(deleted.status, 200);

    const deletedHistory = await fetch(`${baseUrl}/api/chat/history`, {
      headers: { Authorization: `Bearer ${firstToken}` }
    });
    assert.equal(deletedHistory.status, 404);

    const remainingMessages = await getPool().query(
      'SELECT count(*)::int AS count FROM chat_messages WHERE session_id = $1',
      [firstSessionId]
    );
    assert.equal(remainingMessages.rows[0].count, 0);

    const secondHistoryAfterDelete = await fetch(`${baseUrl}/api/chat/history`, {
      headers: { Cookie: secondCookieHeader }
    });
    assert.equal(secondHistoryAfterDelete.status, 200);
    assert.equal((await secondHistoryAfterDelete.json()).data.length, 2);
  } finally {
    for (const token of [firstToken, secondToken]) {
      if (!token) continue;
      await fetch(`${baseUrl}/api/chat/session`, {
        method: 'DELETE',
        headers: { Cookie: `ketabchat_session=${token}` }
      });
    }
  }
});

test('failed assistant insert rolls back the entire guest chat turn', { skip: !hasDatabase }, async () => {
  const pool = getPool();
  await pool.query(`
    CREATE OR REPLACE FUNCTION ketabchat_test_fail_assistant() RETURNS trigger AS $$
    BEGIN
      IF NEW.role = 'assistant' THEN
        RAISE EXCEPTION 'forced assistant insert failure';
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `);
  await pool.query(`
    CREATE TRIGGER ketabchat_test_fail_assistant
    BEFORE INSERT ON chat_messages
    FOR EACH ROW EXECUTE FUNCTION ketabchat_test_fail_assistant()
  `);

  const before = await pool.query(`
    SELECT
      (SELECT count(*)::int FROM chat_sessions) AS sessions,
      (SELECT count(*)::int FROM chat_messages) AS messages
  `);

  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'سلام' })
    });
    assert.equal(response.status, 500);

    const afterCounts = await pool.query(`
      SELECT
        (SELECT count(*)::int FROM chat_sessions) AS sessions,
        (SELECT count(*)::int FROM chat_messages) AS messages
    `);
    assert.deepEqual(afterCounts.rows[0], before.rows[0]);
  } finally {
    await pool.query('DROP TRIGGER IF EXISTS ketabchat_test_fail_assistant ON chat_messages');
    await pool.query('DROP FUNCTION IF EXISTS ketabchat_test_fail_assistant()');
  }
});

test('unknown API routes return a JSON 404 response', async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).success, false);
});

test('unknown book returns a JSON 404 response', { skip: !hasDatabase }, async () => {
  const response = await fetch(`${baseUrl}/api/books/not-a-real-book`);
  assert.equal(response.status, 404);
  const body = await response.json();
  assert.equal(body.success, false);
});
