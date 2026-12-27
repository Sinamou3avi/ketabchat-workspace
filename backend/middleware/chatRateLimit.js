function createChatRateLimiter({
  limit = 20,
  windowMs = 60_000,
  now = Date.now,
  maxBuckets = 5000
} = {}) {
  const buckets = new Map();

  return function chatRateLimit(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const currentTime = now();
    let bucket = buckets.get(key);

    if (!bucket || currentTime - bucket.startedAt >= windowMs) {
      bucket = { startedAt: currentTime, count: 0 };
      buckets.set(key, bucket);
    }

    if (bucket.count >= limit) {
      const retryAfter = Math.max(1, Math.ceil((bucket.startedAt + windowMs - currentTime) / 1000));
      res.set('Retry-After', String(retryAfter));
      res.set('RateLimit-Limit', String(limit));
      res.set('RateLimit-Remaining', '0');
      return res.status(429).json({
        success: false,
        message: 'تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.'
      });
    }

    bucket.count += 1;
    res.set('RateLimit-Limit', String(limit));
    res.set('RateLimit-Remaining', String(Math.max(0, limit - bucket.count)));

    if (buckets.size > maxBuckets) {
      for (const [client, entry] of buckets) {
        if (currentTime - entry.startedAt >= windowMs) buckets.delete(client);
      }
      if (buckets.size > maxBuckets) {
        const oldest = [...buckets.entries()].sort((a, b) => a[1].startedAt - b[1].startedAt);
        while (buckets.size > maxBuckets) buckets.delete(oldest.shift()[0]);
      }
    }

    return next();
  };
}

module.exports = createChatRateLimiter;
