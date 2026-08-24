const express = require('express');
const portfolio = require('../data/portfolio');

const router = express.Router();

/**
 * GET /api/portfolio
 * The whole payload. Small enough (~10kb) that splitting it into
 * per-section endpoints would cost more round trips than it saves.
 *
 * GET /api/portfolio?section=projects returns just one slice, which is
 * handy while developing.
 */
router.get('/', (req, res) => {
  const { section } = req.query;

  if (section) {
    if (!Object.prototype.hasOwnProperty.call(portfolio, section)) {
      return res.status(404).json({
        error: `Unknown section "${section}"`,
        available: Object.keys(portfolio),
      });
    }
    return res.json({ [section]: portfolio[section] });
  }

  // Content changes only when the data file changes, so let the browser cache it briefly.
  res.set('Cache-Control', 'public, max-age=300');
  res.json(portfolio);
});

module.exports = router;
