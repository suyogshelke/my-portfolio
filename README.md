# Suyog Shelke — Portfolio

**Live Site:** [https://suyog-portfolio-nine.vercel.app](https://suyog-portfolio-nine.vercel.app)

An interactive single-page portfolio. React 18 + Vite on the front, Express 4 on the back, and hand-written CSS for every animation — no Tailwind, no Framer Motion, no animation library.

The site reads all of its content from the API at runtime and falls back to a bundled copy if the API is not running, so the frontend works standalone.

## Quick start

You need Node 18 or newer. The two halves install separately.

**Terminal 1 — the API**

```bash
cd backend
npm install
cp .env.example .env     # optional; sensible defaults are built in
npm run dev              # http://localhost:5000
```

**Terminal 2 — the site**

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

Open http://localhost:5173. The Vite dev server proxies `/api/*` to `localhost:5000`, so no URL is hard-coded anywhere in the React code.

From the repo root there are shortcuts for the same thing: `npm run dev` starts the site, `npm run dev:api` starts the API, and `npm run build` produces the production bundle. To preview that bundle, run `npm run preview` in `frontend/`.

## How content works

Everything you read on the site — every paragraph, project, skill level, and date — lives in one file:

```
backend/data/portfolio.js
```

Edit that file and the whole site changes. Nothing is hard-coded into components.

Because the frontend also ships an offline copy, there are two places the content could drift apart. A script keeps them in sync:

```bash
node scripts/sync-content.js
```

That regenerates `frontend/src/data/fallbackPortfolio.js` from the backend data file. Run it whenever you edit content, and never edit the generated file by hand — it has a banner saying as much and will be overwritten.

## Project structure

```
my portfolio/
├── vercel.json                    build settings + /api routing
├── package.json                   deps for the serverless function
├── api/index.js                   Vercel entry — re-exports the Express app
├── backend/
│   ├── server.js                  Express app, CORS allowlist, error handling
│   ├── data/portfolio.js          ← ALL site content lives here
│   ├── routes/
│   │   ├── portfolio.js           GET /api/portfolio
│   │   └── contact.js             POST /api/contact → Resend
│   └── middleware/rateLimit.js    dependency-free fixed-window limiter
├── frontend/
│   ├── index.html
│   ├── vite.config.js             dev proxy /api → :5000
│   ├── public/                    resume PDF, served straight from the CDN
│   └── src/
│       ├── App.jsx
│       ├── sections/              Hero, About, Experience, Projects,
│       │                          Skills, Education, Contact, Footer
│       ├── components/            Nav, Icon, Reveal, MagneticButton,
│       │                          ParticleField, CustomCursor, Aurora…
│       ├── hooks/                 8 small hooks, one job each
│       ├── data/fallbackPortfolio.js   generated — do not edit
│       └── styles/                tokens → base → animations →
│                                  components → sections
└── scripts/sync-content.js
```

The stylesheets are imported in that exact order in `App.jsx`, and the order matters: `tokens.css` defines the custom properties everything else consumes.

## API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/portfolio` | Full content payload, cached 5 min |
| GET | `/api/portfolio?section=projects` | One slice, handy while developing |
| POST | `/api/contact` | Validates, then emails the message |
| GET | `/api/health` | Uptime check |

Contact submissions are validated on both sides (mirrored rules), rate-limited to 5 per 15 minutes per IP, and delivered by email through [Resend](https://resend.com). There is a honeypot field named `company` that real users never see; anything that fills it is silently rejected. Submitted text is HTML-escaped before it goes into the email. `GET /api/contact` reports only whether delivery is configured, never message contents.

Nothing is written to disk, which is what lets the same code run on a read-only serverless filesystem. With no `RESEND_API_KEY` set, messages are logged to the terminal instead of emailed, so the form stays usable in local development without credentials.

The resume is a static file in `frontend/public/`, so it is served by the CDN rather than through the API.

## Environment variables

Backend, all optional:

```
PORT=5000
CLIENT_ORIGIN=http://localhost:5173,http://localhost:4173
RESEND_API_KEY=
CONTACT_TO=you@example.com
CONTACT_FROM=Portfolio <onboarding@resend.dev>
```

`CLIENT_ORIGIN` is the CORS allowlist. On Vercel the deployment URL is added automatically, so you only need this when the frontend is hosted separately from the API.

`RESEND_API_KEY` switches the contact form from logging to sending. Until you verify a domain in Resend, `CONTACT_TO` has to be the address your Resend account was created with, and `CONTACT_FROM` has to stay on `onboarding@resend.dev`.

Frontend needs nothing. Leave `VITE_API_URL` unset and the app calls `/api/*` on its own origin, which is what you want both locally (Vite proxies it) and on a single-project Vercel deploy. Set it only if you host the two halves on different domains.

## Motion and accessibility

The interactions are a scroll-reveal system driven by IntersectionObserver, a timeline whose spine fills as you scroll it, pointer-tracked 3D tilt on cards, buttons that lean toward the cursor, a typewriter in the hero, count-up statistics, a canvas constellation field, a custom cursor, and a dark/light toggle that persists to `localStorage`.

The signature detail is the hero name: a radial gradient clipped to the letterforms with `background-clip: text`, whose centre follows your pointer, so moving the mouse sweeps light across the type.

None of it is decoration-only. Every animation respects `prefers-reduced-motion` — the last block of `animations.css` forces revealed elements visible and cuts transitions, so the site is fully usable with motion disabled. Tilt and cursor effects are also disabled under `@media (hover: none)` so they never interfere on touch. Focus rings are preserved via `:focus-visible`, the nav is keyboard navigable, the mobile sheet closes on Escape, and there is a skip link and a print stylesheet.

## Deploying

The project is set up to deploy to Vercel as a **single project**: the built frontend is served as static files from the CDN, and the whole Express app runs as one serverless function behind `/api/*`. Both halves share a domain, so there is no CORS configuration and no second URL to keep in sync.

Three files make that work:

- `vercel.json` — builds `frontend/` and routes `/api/*` to the function
- `api/index.js` — the entry point, which just re-exports the Express app
- root `package.json` — declares `express` and `cors` so Vercel installs them for the function

`backend/server.js` only calls `app.listen()` when it is run directly, so the same app serves `localhost:5000` in development and production traffic on Vercel. There is no second implementation to maintain.

Step-by-step instructions, including every environment variable and the Resend setup, are in **[DEPLOYMENT.md](DEPLOYMENT.md)**.

## A note on verification

The API was run and exercised for real. Driving `api/index.js` — the exact handler Vercel invokes — the following all pass: every endpoint returns the expected status, contact validation rejects short names, malformed emails, over-long messages and honeypot submissions with per-field errors, the rate limiter cuts in after 5 posts, a disallowed `Origin` gets a 403, unknown routes return JSON 404s, and responses never echo message contents.

The Resend path was tested with `fetch` intercepted, which confirms the outbound request without sending mail: correct endpoint, bearer auth, `reply_to` set to the visitor so Reply works, and both HTML and text parts present. Hostile input was included deliberately — a submission containing `<img onerror=…>` and `<script>` comes out escaped, with no tag able to form in the email. A Resend failure surfaces as a 502 pointing the visitor at a direct email address, leaking no upstream detail.

On the frontend, all 29 React files and 7 Node files were parsed with Babel — a real parse, so any syntax error that would break the build shows up — and all 67 relative imports resolve to files that export what is imported. The stylesheets have balanced braces and every custom property that is read is defined in CSS or set from JavaScript.

What was **not** run: the production frontend bundle, and therefore no screenshots. The environment this was generated in had no access to the npm registry, so the Vite toolchain could not be installed there. Expect your first `npm install` and `npm run build` to be the real ones.

Because of that gap, one problem only surfaced at deploy time: `frontend/package.json` asked for `vite@^8` while `@vitejs/plugin-react@4.7.0` supports at most `vite@^7`, so a clean `npm install` refused the pair. `vite` is now pinned to `^7.3.6`, which the plugin supports, and `vite.config.js` uses only long-stable APIs (`defineConfig`, `plugins`, `server.proxy`), so nothing in it depends on the major version. The stale `frontend/package-lock.json` was deleted along with the change — run `npm install` in `frontend/` and commit the lockfile it generates.
