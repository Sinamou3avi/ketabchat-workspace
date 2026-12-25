const DEFAULT_PORT = 3001;

function loadConfig(env = process.env) {
  const rawPort = env.PORT ?? String(DEFAULT_PORT);

  if (!/^\\d+$/.test(String(rawPort))) {
    throw new Error('Invalid PORT: expected an integer between 1 and 65535');
  }

  const port = Number(rawPort);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT: expected an integer between 1 and 65535');
  }

  return Object.freeze({ port });
}

module.exports = { loadConfig };
