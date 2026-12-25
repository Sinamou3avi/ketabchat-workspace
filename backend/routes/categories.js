const express = require('express');
const books = require('../data/books.json');

const router = express.Router();

router.get('/', (req, res) => {
  const categories = [...new Set(books.map(book => book.category))];
  res.json({ success: true, data: ['همه', ...categories] });
});

module.exports = router;
