const express = require('express');
const booksRepository = require('../repositories/booksRepository');

const router = express.Router();

router.get('/', async (req, res, next) => {
  const { category, q } = req.query;

  if ((category !== undefined && typeof category !== 'string') ||
      (q !== undefined && typeof q !== 'string')) {
    return res.status(400).json({
      success: false,
      message: 'پارامترهای جست‌وجو نامعتبر هستند'
    });
  }

  try {
    const data = await booksRepository.listBooks({ category, q });
    return res.json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const book = await booksRepository.findBookById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'کتاب پیدا نشد' });
    }
    return res.json({ success: true, data: book });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
