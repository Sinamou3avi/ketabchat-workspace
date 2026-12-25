const express = require('express');
const cors = require('cors');
const path = require('path');
const booksRouter = require('./routes/books');
const categoriesRouter = require('./routes/categories');
const chatRouter = require('./routes/chat');
const apiNotFound = require('./middleware/apiNotFound');
const errorHandler = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.static(path.join(__dirname, '../frontend')));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'کتابچت API آماده است' });
  });

  app.use('/api/books', booksRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api', apiNotFound);

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
  });

  app.use(errorHandler);

  return app;
}

module.exports = createApp;
