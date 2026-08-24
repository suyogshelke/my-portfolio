/**
 * Dependency-free fixed-window rate limiter.
 * Fine for a single-instance portfolio API. If you ever run more than
 * one instance, swap this for express-rate-limit backed by Redis.
 */
module.exports = function rateLimit({ windowMs = 15 * 60 * 1000, max = 5 } = {}) {
  const hits = new Map(); // ip -> { count, resetAt }

  // Stop the map growing forever.
  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of hits) {
      if (record.resetAt <= now) hits.delete(ip);
    }
  }, windowMs);
  sweeper.unref?.();

  return function limiter(req, res, next) {
    // Only meter writes; GETs are cheap.
    if (req.method === 'GET' || req.method === 'OPTIONS') return next();

    const key = req.ip || 'unknown';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || record.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;

    if (record.count > max) {
      const retryAfter = Math.ceil((record.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        ok: false,
        error: `Too many messages. Try again in ${Math.ceil(retryAfter / 60)} minutes.`,
      });
    }

    next();
  };
};
