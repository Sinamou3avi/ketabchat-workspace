function apiNotFound(req, res) {
  res.status(404).json({ success: false, message: 'مسیر API پیدا نشد' });
}

module.exports = apiNotFound;
