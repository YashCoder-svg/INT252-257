// Simple in-memory rate limiter — replace with Redis for multi-instance deployments
// Usage: app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }))

const store = new Map();

function rateLimit({ windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests' } = {}) {
  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.connection?.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean expired entries
    if (store.has(key)) {
      const hits = store.get(key).filter(ts => ts > windowStart);
      store.set(key, hits);
    }

    const hits = store.get(key) || [];

    if (hits.length >= max) {
      res.setHeader('Retry-After', Math.ceil(windowMs / 1000));
      return res.status(429).json({ success: false, message, code: 'RATE_LIMITED' });
    }

    hits.push(now);
    store.set(key, hits);

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - hits.length));
    next();
  };
}

module.exports = { rateLimit };
