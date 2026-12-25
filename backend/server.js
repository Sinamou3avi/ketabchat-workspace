const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { loadConfig } = require('./config');
const books = require('./data/books.json');

const { port: PORT } = loadConfig();
const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// ==================== API Routes ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'کتابچت API آماده است' });
});

// Get all books
app.get('/api/books', (req, res) => {
  const { category, q } = req.query;

  if ((category !== undefined && typeof category !== 'string') ||
      (q !== undefined && typeof q !== 'string')) {
    return res.status(400).json({
      success: false,
      message: 'پارامترهای جست‌وجو نامعتبر هستند'
    });
  }

  let result = [...books];

  if (category && category !== 'همه') {
    result = result.filter(book => book.category === category);
  }

  if (q) {
    const query = q.toLowerCase();
    result = result.filter(
      book =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }

  res.json({ success: true, count: result.length, data: result });
});

// Get single book
app.get('/api/books/:id', (req, res) => {
  const book = books.find(item => item.id === req.params.id);
  if (!book) {
    return res.status(404).json({ success: false, message: 'کتاب پیدا نشد' });
  }
  res.json({ success: true, data: book });
});

// Categories
app.get('/api/categories', (req, res) => {
  const categories = [...new Set(books.map(book => book.category))];
  res.json({ success: true, data: ['همه', ...categories] });
});

// Simple AI Chat mock
const chatHistory = {};

app.post('/api/chat', (req, res) => {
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

  // Simple rule-based responses (mock AI)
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

// Get chat history
app.get('/api/chat/:sessionId', (req, res) => {
  const history = chatHistory[req.params.sessionId] || [];
  res.json({ success: true, data: history });
});

// Keep API misses in the JSON API response contract.
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'مسیر API پیدا نشد' });
});

// Fallback to frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Centralized error response for parser and unexpected route errors.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;
  const message = status < 500
    ? err.message
    : 'خطای داخلی سرور';

  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message });
});

app.listen(PORT, () => {
  console.log(`\n✦ کتابچت سرور آماده است`);
  console.log(`  → http://localhost:${PORT}`);
  console.log(`  → API: http://localhost:${PORT}/api/books\n`);
});
