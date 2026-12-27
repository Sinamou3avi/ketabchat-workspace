const { createHash, randomBytes, randomUUID } = require('node:crypto');
const express = require('express');
const books = require('../data/books.json');
const { getPool } = require('../db/pool');
const chatRepository = require('../repositories/chatRepository');
const createChatRateLimiter = require('../middleware/chatRateLimit');

const router = express.Router();
const SESSION_COOKIE = 'ketabchat_session';
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/chat',
  maxAge: 10 * 365 * 24 * 60 * 60 * 1000
};

function parseBearerToken(req) {
  const authorization = req.get('authorization');
  let token;
  let source = 'cookie';

  if (authorization !== undefined) {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(authorization);
    if (!match) return { token: null, invalid: true };
    token = match[1];
    source = 'header';
  } else {
    const cookie = (req.headers.cookie || '')
      .split(';')
      .map(part => part.trim())
      .find(part => part.startsWith(`${SESSION_COOKIE}=`));
    if (!cookie) return { token: null, invalid: false, source };
    try {
      token = decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1));
    } catch {
      return { token: null, invalid: true };
    }
  }

  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return { token: null, invalid: true };
  const decoded = Buffer.from(token, 'base64url');
  if (decoded.length !== 32 || decoded.toString('base64url') !== token) {
    return { token: null, invalid: true };
  }

  return { token, invalid: false, source };
}

function hashBearerToken(token) {
  return createHash('sha256').update(token, 'utf8').digest();
}

function generateReply(message) {
  const lower = message.toLowerCase();

  if (lower.includes('پیشنهاد') || lower.includes('پیشنهاد بده') || lower.includes('چی بخونم')) {
    const random = books[Math.floor(Math.random() * books.length)];
    return `پیشنهاد من کتاب «${random.title}» نوشته ${random.author} است. این کتاب در دسته ${random.category} قرار داره و قیمتش ${random.priceFormatted} هست. اگه دوست داشتی می‌تونم بیشتر در موردش توضیح بدم.`;
  }

  if (lower.includes('خلاصه') || lower.includes('خلاصه بگو')) {
    const found = books.find(book => lower.includes(book.title.toLowerCase().slice(0, 4)));
    if (found) return `خلاصه کتاب «${found.title}»:\n${found.description}`;
    return 'کدام کتاب رو می‌خوای خلاصه‌اش رو بدونم؟ اسمش رو بگو تا برات توضیح بدم.';
  }

  if (lower.includes('قیمت') || lower.includes('چند')) {
    return 'کدوم کتاب مدنظرت هست؟ اسمش رو بگو تا قیمت دقیق رو بگم.';
  }

  if (lower.includes('سلام') || lower.includes('درود')) {
    return 'سلام! من دستیار کتاب‌خوان کتابچت هستم. می‌تونم کتاب پیشنهاد بدم، خلاصه بگم یا کمکت کنم انتخاب کنی. چی تو ذهنته؟';
  }

  return 'جالب بود! می‌تونی دقیق‌تر بگی دنبال چه نوع کتابی هستی؟ (رمان، توسعه فردی، روان‌شناسی و ...) یا اسم کتاب خاصی رو بگو.';
}

function unauthorized(res) {
  return res.status(401).json({ success: false, message: 'نشست گفت‌وگو معتبر نیست' });
}

router.post('/', createChatRateLimiter(), async (req, res, next) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const message = body.message;

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ success: false, message: 'پیام باید یک رشته غیرخالی باشد' });
  }

  const parsed = parseBearerToken(req);
  if (parsed.invalid) return unauthorized(res);

  const isNewSession = !parsed.token;
  const token = parsed.token || randomBytes(32).toString('base64url');
  const tokenHash = hashBearerToken(token);
  const reply = generateReply(message.trim());
  let client;
  let transactionOpen = false;

  try {
    client = await getPool().connect();
    await client.query('BEGIN');
    transactionOpen = true;

    let sessionId;
    if (isNewSession) {
      sessionId = randomUUID();
      await chatRepository.createSession(client, sessionId, tokenHash);
    } else {
      sessionId = await chatRepository.findSessionIdByTokenHash(client, tokenHash);
      if (!sessionId) {
        await client.query('ROLLBACK');
        transactionOpen = false;
        return unauthorized(res);
      }
    }

    await chatRepository.insertMessage(client, sessionId, 'user', message.trim());
    await chatRepository.insertMessage(client, sessionId, 'assistant', reply);
    await chatRepository.touchSession(client, sessionId);
    const history = await chatRepository.listMessages(client, sessionId);

    await client.query('COMMIT');
    transactionOpen = false;

    if (isNewSession || parsed.source === 'cookie') {
      res.cookie(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS);
    }
    return res.json({ success: true, reply, history });
  } catch (error) {
    if (transactionOpen && client) await client.query('ROLLBACK').catch(() => {});
    return next(error);
  } finally {
    if (client) client.release();
  }
});

router.get('/history', async (req, res, next) => {
  const parsed = parseBearerToken(req);
  if (parsed.invalid || !parsed.token) return unauthorized(res);

  try {
    const history = await chatRepository.listMessagesByTokenHash(hashBearerToken(parsed.token));
    if (history === null) {
      return res.status(404).json({ success: false, message: 'گفت‌وگو پیدا نشد' });
    }
    if (parsed.source === 'cookie') res.cookie(SESSION_COOKIE, parsed.token, SESSION_COOKIE_OPTIONS);
    return res.json({ success: true, data: history });
  } catch (error) {
    return next(error);
  }
});

router.delete('/session', async (req, res, next) => {
  const parsed = parseBearerToken(req);
  if (parsed.invalid || !parsed.token) return unauthorized(res);

  try {
    const deleted = await chatRepository.deleteSessionByTokenHash(hashBearerToken(parsed.token));
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'گفت‌وگو پیدا نشد' });
    }
    res.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/chat'
    });
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
