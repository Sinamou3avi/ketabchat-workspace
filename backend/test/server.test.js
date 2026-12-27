const { spawn } = require('node:child_process');
const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');

const port = 3100 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;
const hasDatabase = Boolean(process.env.DATABASE_URL);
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

test('unknown book returns a JSON 404 response', { skip: !hasDatabase }, async () => {
  const response = await fetch(`${baseUrl}/api/books/not-a-real-book`);
  assert.equal(response.status, 404);
  const body = await response.json();
  assert.equal(body.success, false);
});
