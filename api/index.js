/**
 * Vercel serverless entry point.
 *
 * Vercel turns every file in this directory into a serverless function, and
 * vercel.json rewrites all of /api/* to this one. Because backend/server.js
 * exports the Express app and only calls app.listen() when run directly, the
 * same app that serves localhost:5000 in development handles production
 * traffic too — there is no second implementation to keep in sync.
 */
const app = require('../backend/server.js');

module.exports = (req, res) => {
  // The Express routes are declared with their /api prefix (/api/portfolio,
  // /api/contact). Depending on how the rewrite is resolved, the prefix may
  // already be stripped by the time the function is invoked, so restore it
  // when it is missing. Harmless when it is already correct.
  if (!req.url.startsWith('/api')) {
    req.url = req.url === '/' ? '/api' : `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }

  return app(req, res);
};
