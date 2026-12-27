const express = require('express');
const booksRepository = require('../repositories/booksRepository');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const categories = await booksRepository.listCategories();
    return res.json({ success: true, data: ['همه', ...categories] });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
