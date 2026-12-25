function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;
  const message = status < 500
    ? err.message
    : 'خطای داخلی سرور';

  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message });
}

module.exports = errorHandler;
