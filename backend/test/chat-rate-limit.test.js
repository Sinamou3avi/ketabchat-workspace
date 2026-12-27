const test = require('node:test');
const assert = require('node:assert/strict');
const createChatRateLimiter = require('../middleware/chatRateLimit');

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('chat rate limiter caps requests per IP and resets after the window', () => {
  let currentTime = 1000;
  let nextCalls = 0;
  const limiter = createChatRateLimiter({
    limit: 2,
    windowMs: 1000,
    now: () => currentTime
  });
  const req = { ip: '127.0.0.1' };

  const first = createResponse();
  limiter(req, first, () => { nextCalls += 1; });
  assert.equal(first.statusCode, 200);
  assert.equal(first.headers['RateLimit-Remaining'], '1');

  const second = createResponse();
  limiter(req, second, () => { nextCalls += 1; });
  assert.equal(second.statusCode, 200);
  assert.equal(second.headers['RateLimit-Remaining'], '0');

  const blocked = createResponse();
  limiter(req, blocked, () => { nextCalls += 1; });
  assert.equal(blocked.statusCode, 429);
  assert.equal(blocked.headers['Retry-After'], '1');
  assert.equal(blocked.body.success, false);
  assert.equal(nextCalls, 2);

  currentTime += 1000;
  const afterWindow = createResponse();
  limiter(req, afterWindow, () => { nextCalls += 1; });
  assert.equal(afterWindow.statusCode, 200);
  assert.equal(afterWindow.headers['RateLimit-Remaining'], '1');
  assert.equal(nextCalls, 3);
});

test('chat rate limiter keeps client buckets isolated', () => {
  const limiter = createChatRateLimiter({ limit: 1, windowMs: 1000, now: () => 1000 });
  let firstNext = 0;
  let secondNext = 0;
  limiter({ ip: '192.0.2.1' }, createResponse(), () => { firstNext += 1; });
  limiter({ ip: '192.0.2.2' }, createResponse(), () => { secondNext += 1; });
  assert.equal(firstNext, 1);
  assert.equal(secondNext, 1);
});

test('chat rate limiter bounds the number of tracked client buckets', () => {
  const limiter = createChatRateLimiter({
    limit: 1,
    windowMs: 10000,
    now: () => 1000,
    maxBuckets: 2
  });
  let nextCalls = 0;
  const call = ip => limiter({ ip }, createResponse(), () => { nextCalls += 1; });

  call('192.0.2.10');
  call('192.0.2.11');
  call('192.0.2.12');
  call('192.0.2.10');

  assert.equal(nextCalls, 4);
});
