const test = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../config');

test('configuration uses the default port when PORT is not provided', () => {
  assert.deepEqual(loadConfig({}), { port: 3001 });
});

test('configuration accepts a valid custom port', () => {
  assert.deepEqual(loadConfig({ PORT: '8080' }), { port: 8080 });
});

test('configuration rejects non-numeric ports', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /Invalid PORT/);
});

test('configuration rejects ports outside the TCP port range', () => {
  assert.throws(() => loadConfig({ PORT: '0' }), /Invalid PORT/);
  assert.throws(() => loadConfig({ PORT: '65536' }), /Invalid PORT/);
});

test('configuration rejects fractional and whitespace-padded ports', () => {
  assert.throws(() => loadConfig({ PORT: '3000.5' }), /Invalid PORT/);
  assert.throws(() => loadConfig({ PORT: ' 3000' }), /Invalid PORT/);
});
