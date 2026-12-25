const express = require('express');
const books = require('../data/books.json');

const router = express.Router();

router.get('/', (req, res) => {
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

router.get('/:id', (req, res) => {
  const book = books.find(item => item.id === req.params.id);
  if (!book) {
    return res.status(404).json({ success: false, message: 'کتاب پیدا نشد' });
  }
  res.json({ success: true, data: book });
});

module.exports = router;
