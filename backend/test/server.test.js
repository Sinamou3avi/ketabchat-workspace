const { spawn } = require('node:child_process');
const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');

const port = 3100 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    cwd: __dirname + '/..',
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error('Backend process exited before becoming ready');
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('Backend did not become ready within 10 seconds');
});

after(() => {
  if (server && server.exitCode === null) server.kill('SIGTERM');
});

test('health endpoint returns an OK status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, 'ok');
});

test('categories endpoint returns the available categories', async () => {
  const response = await fetch(`${baseUrl}/api/categories`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.ok(body.data.includes('همه'));
  assert.ok(body.data.length > 1);
});

test('book catalogue returns a non-empty list', async () => {
  const response = await fetch(`${baseUrl}/api/books`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.ok(body.count > 0);
  assert.equal(body.data.length, body.count);
});

test('book search filters by query', async () => {
  const response = await fetch(`${baseUrl}/api/books?q=%D9%85%D9%84%D8%AA`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(body.data.length > 0);
  assert.ok(body.data.every(book => book.title.includes('ملت')));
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

test('unknown API routes return a JSON 404 response', async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).success, false);
});

test('unknown book returns a JSON 404 response', async () => {
  const response = await fetch(`${baseUrl}/api/books/not-a-real-book`);
  assert.equal(response.status, 404);
  const body = await response.json();
  assert.equal(body.success, false);
});
