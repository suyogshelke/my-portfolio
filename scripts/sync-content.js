/**
 * Generates frontend/src/data/fallbackPortfolio.js from backend/data/portfolio.js
 * so the offline copy can never drift from the API's copy.
 *
 * Run from the repo root:  node scripts/sync-content.js
 */
const fs = require('fs');
const path = require('path');

const root = __dirname.replace(/scripts$/, '');
const source = path.join(root, 'backend', 'data', 'portfolio.js');
const target = path.join(root, 'frontend', 'src', 'data', 'fallbackPortfolio.js');

const data = require(source);

const banner = `/**
 * AUTO-GENERATED — do not edit by hand.
 *
 * Mirror of backend/data/portfolio.js, bundled so the site still renders
 * if the API is unreachable. Regenerate after editing the backend data:
 *
 *     node scripts/sync-content.js
 */

`;

const body = `export const fallbackPortfolio = ${JSON.stringify(data, null, 2)};\n`;

fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, banner + body);

const kb = (Buffer.byteLength(banner + body) / 1024).toFixed(1);
console.log(`Wrote ${path.relative(root, target)} (${kb} kB)`);
