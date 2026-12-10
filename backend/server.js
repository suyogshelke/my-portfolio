const express = require('express');
const cors = require('cors');

const portfolioRoutes = require('./routes/portfolio');
const githubRoutes = require('./routes/github');
const contactRoutes = require('./routes/contact');
const rateLimit = require('./middleware/rateLimit');

const app = express();
const PORT = process.env.PORT || 5000;

/* ---------------------------------------------------------------- config */

// In dev the Vite server runs on 5173. In production set CLIENT_ORIGIN
// to the deployed frontend URL (comma-separated list is allowed).
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Vercel injects these automatically. Adding them means a single-project deploy
// (frontend + API on one domain) needs no manual CORS setup, and every preview
// deployment works too — browsers send an Origin header on POST even same-origin,
// so without this the contact form would 403 on a fresh deploy.
for (const host of [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
  if (host) allowedOrigins.push(`https://${host}`);
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin/non-browser requests (curl, Postman, SSR) which send no Origin.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
  })
);

app.use(express.json({ limit: '16kb' }));
app.disable('x-powered-by');

// Tiny request log so you can see traffic while developing.
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl}`);
  next();
});

/* ---------------------------------------------------------------- routes */

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()), version: '2.0.0' });
});

app.use('/api/portfolio', portfolioRoutes);
app.use('/api/github', githubRoutes);

// 5 messages per 15 minutes per IP keeps the inbox clean.
app.use('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, max: 5 }), contactRoutes);

/* ------------------------------------------------------- errors & 404s */

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

app.use((err, _req, res, _next) => {
  const isCors = /CORS/.test(err.message || '');
  const status = isCors ? 403 : err.status || 500;
  console.error('Request failed:', err.message);
  res.status(status).json({ error: isCors ? err.message : 'Something went wrong on the server' });
});

/* ---------------------------------------------------------------- start */

// Skip listening when imported by a test runner.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  Portfolio API running on http://localhost:${PORT}`);
    console.log(`  Content     GET  /api/portfolio`);
    console.log(`  GitHub      GET  /api/github`);
    console.log(`  Contact     POST /api/contact`);
    console.log(`  Health      GET  /api/health`);
    console.log(`  Allowing    ${allowedOrigins.join(', ')}\n`);
  });
}

module.exports = app;
