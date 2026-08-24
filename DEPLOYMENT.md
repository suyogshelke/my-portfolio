# Deploying to Vercel

This gets the portfolio live on Vercel's free Hobby tier — frontend and API on one domain, no credit card, no CORS setup.

Roughly 15 minutes, most of it waiting for builds.

---

## What you are deploying

One Vercel project doing two jobs:

- **The site** — `frontend/` is built with Vite and served as static files from Vercel's CDN
- **The API** — the entire Express app runs as a single serverless function, reached at `/api/*`

Both live on the same domain, which is why nothing needs a CORS allowlist or a second URL.

The pieces that make it work:

| File | Job |
| --- | --- |
| `vercel.json` | Build command, output directory, and the rewrite sending `/api/*` to the function |
| `api/index.js` | Entry point — re-exports the Express app from `backend/server.js` |
| `package.json` (root) | Declares `express` and `cors` so Vercel installs them for the function |

`backend/server.js` only calls `app.listen()` when run directly, so the same app serves `localhost:5000` and production. Nothing is duplicated.

---

## Step 1 — Set up Resend for the contact form

Do this first; you will need the key in step 4.

Vercel's filesystem is read-only, so the contact form cannot write messages to a file. It emails them instead.

1. Sign up at [resend.com](https://resend.com) — free tier, no card, 3,000 emails/month
2. Go to **API Keys** → **Create API Key**, give it send permission
3. Copy the key (starts with `re_`). It is shown once.

**The one limitation worth knowing:** until you verify a domain, Resend only lets you send *from* `onboarding@resend.dev` and only *to* the email address your Resend account was created with. For a portfolio contact form that is usually fine — the messages are going to you anyway. Just make sure you sign up with the address where you want messages to land.

If you later verify your own domain in Resend, set `CONTACT_FROM` to something like `Portfolio <hello@yourdomain.com>` and `CONTACT_TO` to anything you like.

---

## Step 2 — Push to GitHub

From `D:\my portfolio`:

```bash
git init
git add .
git commit -m "Interactive portfolio — React + Express"
```

Create an empty repository on GitHub (no README, no .gitignore — you already have both), then:

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

Before pushing, confirm no secrets are going along:

```bash
git status --short
git ls-files | grep -i env
```

The second command should print only `backend/.env.example` and `frontend/.env.example`. If it lists a bare `.env`, stop and remove it with `git rm --cached backend/.env`.

`node_modules/` and `frontend/dist/` are already gitignored. The `package-lock.json` files **should** be committed — Vercel wants them.

---

## Step 3 — Import the project into Vercel

1. Sign in at [vercel.com](https://vercel.com) with GitHub
2. **Add New** → **Project** → pick your repository
3. Leave every build setting alone

That last point matters. Vercel will show Framework Preset as "Other" with empty build fields, and that is correct — `vercel.json` supplies the build command and output directory. Typing values into the dashboard on top of `vercel.json` is the most common way this deploy goes wrong.

Do not set a Root Directory. It stays at the repository root.

---

## Step 4 — Add environment variables

Before clicking Deploy, expand **Environment Variables** and add:

| Name | Value | Required |
| --- | --- | --- |
| `RESEND_API_KEY` | your `re_…` key from step 1 | yes, or the form only logs |
| `CONTACT_TO` | the email that receives messages | yes |
| `CONTACT_FROM` | `Portfolio <onboarding@resend.dev>` | no, this is the default |

Apply them to Production, Preview, and Development.

**Do not set `VITE_API_URL`.** Left unset, the frontend calls `/api/*` on its own origin, which is exactly right here. Setting it points the site at some other host and breaks the contact form.

**Do not set `CLIENT_ORIGIN`.** The app allow-lists `VERCEL_URL` automatically, so production and every preview deployment work without it.

Now click **Deploy** and wait a couple of minutes.

---

## Step 5 — Check it actually works

Open the deployment URL and walk through four things:

1. **Content loads.** If the hero shows a small "API offline — showing bundled content" note, the page fell back to its bundled copy — the site still looks right, but the API is not being reached. See troubleshooting below.
2. **The API responds.** Visit `/api/health` directly. You want `{"ok":true,"uptime":…}`. This is the fastest way to confirm routing.
3. **The resume downloads.** Click Resume in the hero. It is a static file, served by the CDN.
4. **The contact form sends.** Submit a message and check your inbox. A green confirmation means the API accepted and Resend took it.

Every push to `main` now redeploys automatically. Pull requests get their own preview URL.

---

## Troubleshooting

**"API offline — showing bundled content", or the form fails**

Check `/api/health` first, since it isolates the problem:

- **Returns healthy JSON** → the API is fine; the issue is the contact form specifically, so check the function logs (Vercel dashboard → your project → **Logs**) for a Resend error. A 422 from Resend almost always means `CONTACT_TO` is not the address your Resend account was created with.
- **Returns `{"error":"Not found","path":"/api"}`** → the rewrite reached the function but the path was flattened. Replace the `rewrites` block in `vercel.json` with explicit destinations and redeploy:
  ```json
  "rewrites": [
    { "source": "/api/health", "destination": "/api" },
    { "source": "/api/portfolio", "destination": "/api" },
    { "source": "/api/contact", "destination": "/api" }
  ]
  ```
- **Returns Vercel's own 404 page** (HTML, not JSON) → the function was not created. Confirm `api/index.js` is committed (`git ls-files api/`) and that the root `package.json` lists `express` and `cors`.
- **Returns a 500** → open the function logs. A `Cannot find module 'express'` there means the root `package.json` dependencies did not install.

**Build fails with `npm error ERESOLVE` / "Could not resolve dependency"**

A peer dependency conflict — two packages disagree about a version. Read the log for the line beginning `peer`; it names the constraint being violated. This happened once already: `frontend/package.json` asked for `vite@^8`, while `@vitejs/plugin-react@4.7.0` only supports `vite@^4 || ^5 || ^6 || ^7`. The fix was to pin `vite` to `^7.3.6`, a version the plugin supports.

Resist the urge to reach for `--force` or `--legacy-peer-deps`. They silence the check and install the broken combination anyway, which is how the mismatch survived locally long enough to reach the deploy in the first place. Pin a compatible version instead.

**Build fails on `vite: not found`**

The build command installs frontend dependencies itself (`cd frontend && npm install && npm run build`). Do not change it to `npm ci` — there is no `frontend/package-lock.json` committed, so `npm ci` fails outright, and `npm install` also re-resolves the platform-specific native binaries that Vite needs, which a lockfile generated on another OS may not carry.

**Contact form returns 429**

Working as intended: 5 submissions per 15 minutes per IP. Note that serverless instances do not share memory, so the limit is per warm instance rather than global — good enough for a portfolio, not a substitute for real abuse protection.

**Content changes are not showing**

`GET /api/portfolio` is cached for 5 minutes. Also remember that content lives in `backend/data/portfolio.js`, and after editing it you must run `node scripts/sync-content.js` to regenerate the frontend's offline fallback — otherwise the two drift apart and you will see stale text whenever the fallback is used.

---

## Using your own domain

In the Vercel dashboard: **Settings** → **Domains** → add the domain, then point your registrar at the DNS records Vercel shows. HTTPS is issued automatically. Custom domains are included on the free tier.

Nothing in the code needs to change — `VERCEL_URL` allow-listing and the relative `/api` paths both keep working.

---

## What the free tier gives you

Comfortable for a portfolio: 100 GB bandwidth per month, serverless function execution well beyond what this site will use, unlimited static requests, automatic HTTPS, and preview deployments per branch. The main Hobby-tier restriction is that it is for non-commercial use.

Resend's free tier allows 3,000 emails per month, which is thousands more contact messages than a portfolio receives.

---

## One caveat about this guide

The environment where this project was generated had no network access, so the Vercel and Resend specifics here were written from established convention rather than checked against the live documentation on the day. The shapes involved — `vercel.json` build fields, `/api` functions, `POST https://api.resend.com/emails` — have been stable for a long time, and the API code was tested locally against a stubbed Resend endpoint. Still, if a dashboard screen does not match what is described above, trust the dashboard.
