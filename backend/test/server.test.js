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

test('book catalogue returns a non-empty list', async () => {
  const response = await fetch(`${baseUrl}/api/books`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.ok(body.count > 0);
  assert.equal(body.data.length, body.count);
});

test('book search filters by query', async () => {
  const response = await fetch(`${baseUrl}/api/books?q=%D8%B4%D8%A7%D8%B2%D8%AF%D9%87`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(body.data.length > 0);
  assert.ok(body.data.every(book => book.title.includes('شازده') || book.author.includes('شازده') || book.tags.some(tag => tag.includes('شازده'))));
});

test('unknown book returns a JSON 404 response', async () => {
  const response = await fetch(`${baseUrl}/api/books/not-a-real-book`);
  assert.equal(response.status, 404);
  const body = await response.json();
  assert.equal(body.success, false);
});
