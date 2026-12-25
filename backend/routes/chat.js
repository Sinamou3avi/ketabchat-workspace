const express = require('express');
const { v4: uuidv4 } = require('uuid');
const books = require('../data/books.json');

const router = express.Router();
const chatHistory = {};

router.post('/', (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const { message, sessionId } = body;

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ success: false, message: 'پیام باید یک رشته غیرخالی باشد' });
  }

  if (sessionId !== undefined && (typeof sessionId !== 'string' || !sessionId.trim())) {
    return res.status(400).json({ success: false, message: 'شناسه نشست نامعتبر است' });
  }

  const sid = sessionId || uuidv4();
  if (!chatHistory[sid]) chatHistory[sid] = [];

  chatHistory[sid].push({ role: 'user', content: message, at: new Date().toISOString() });

  const lower = message.toLowerCase();
  let reply = '';

  if (lower.includes('پیشنهاد') || lower.includes('پیشنهاد بده') || lower.includes('چی بخونم')) {
    const random = books[Math.floor(Math.random() * books.length)];
    reply = `پیشنهاد من کتاب «${random.title}» نوشته ${random.author} است. این کتاب در دسته ${random.category} قرار داره و قیمتش ${random.priceFormatted} هست. اگه دوست داشتی می‌تونم بیشتر در موردش توضیح بدم.`;
  } else if (lower.includes('خلاصه') || lower.includes('خلاصه بگو')) {
    const found = books.find(book => lower.includes(book.title.toLowerCase().slice(0, 4)));
    if (found) {
      reply = `خلاصه کتاب «${found.title}»:\n${found.description}`;
    } else {
      reply = 'کدام کتاب رو می‌خوای خلاصه‌اش رو بدونم؟ اسمش رو بگو تا برات توضیح بدم.';
    }
  } else if (lower.includes('قیمت') || lower.includes('چند')) {
    reply = 'کدوم کتاب مدنظرت هست؟ اسمش رو بگو تا قیمت دقیق رو بگم.';
  } else if (lower.includes('سلام') || lower.includes('درود')) {
    reply = 'سلام! من دستیار کتاب‌خوان کتابچت هستم. می‌تونم کتاب پیشنهاد بدم، خلاصه بگم یا کمکت کنم انتخاب کنی. چی تو ذهنته؟';
  } else {
    reply = 'جالب بود! می‌تونی دقیق‌تر بگی دنبال چه نوع کتابی هستی؟ (رمان، توسعه فردی، روان‌شناسی و ...) یا اسم کتاب خاصی رو بگو.';
  }

  chatHistory[sid].push({ role: 'assistant', content: reply, at: new Date().toISOString() });

  res.json({
    success: true,
    sessionId: sid,
    reply,
    history: chatHistory[sid]
  });
});

router.get('/:sessionId', (req, res) => {
  const history = chatHistory[req.params.sessionId] || [];
  res.json({ success: true, data: history });
});

module.exports = router;
