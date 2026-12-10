const express = require('express');
const portfolio = require('../data/portfolio');

const router = express.Router();

const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6000;

const cache = {
  username: null,
  data: null,
  fetchedAt: 0,
};

function githubHeaders(accept = 'application/vnd.github+json') {
  const headers = {
    Accept: accept,
    'User-Agent': 'suyog-portfolio-app',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: githubHeaders(),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'suyog-portfolio-app' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`GitHub page ${res.status} for ${url}`);
  }
  return res.text();
}

function parseContributions(html) {
  const headingMatch = html.match(/([0-9,]+)\s+contributions\s+in\s+the\s+last\s+year/i);
  const totalLastYear = headingMatch ? Number(headingMatch[1].replace(/,/g, '')) : null;

  // Map tooltip text by target cell id so each cell carries its exact label.
  const tooltips = new Map();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tipMatch;
  while ((tipMatch = tipRegex.exec(html)) !== null) {
    tooltips.set(tipMatch[1], tipMatch[2].trim());
  }

  const days = [];
  const cellRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*data-level="(\d)"[^>]*>/g;
  let cellMatch;
  while ((cellMatch = cellRegex.exec(html)) !== null) {
    const [, date, id, level] = cellMatch;
    days.push({
      date,
      level: Number(level),
      label: tooltips.get(id) || `Activity level ${level} on ${date}`,
    });
  }

  // GitHub renders its table row-by-row (weekday rows), so sort chronologically.
  days.sort((a, b) => a.date.localeCompare(b.date));

  let activeDays = 0;
  let longestStreak = 0;
  let running = 0;
  for (const day of days) {
    if (day.level > 0) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Current streak counting backwards from the latest day (allow today to have 0 if yesterday was active).
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].level > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }

  return {
    totalLastYear,
    activeDays,
    currentStreak,
    longestStreak,
    // Keep the most recent 26 weeks (~182 days) for a crisp responsive heatmap, plus full count.
    days: days.slice(-182),
  };
}

function summarizeLanguages(repos) {
  const counts = new Map();
  for (const repo of repos) {
    if (!repo.language || repo.fork) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }
  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0) || 1;
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      count,
      percent: Math.round((count / total) * 100),
    }));
}

function formatEvent(ev) {
  const repo = ev.repo?.name || '';
  const createdAt = ev.created_at;
  let action = ev.type.replace(/Event$/, '');
  if (ev.type === 'PushEvent') {
    const count = ev.payload?.size || ev.payload?.commits?.length || 1;
    action = `Pushed ${count} commit${count === 1 ? '' : 's'}`;
  } else if (ev.type === 'CreateEvent') {
    action = `Created ${ev.payload?.ref_type || 'repository'}`;
  } else if (ev.type === 'PullRequestEvent') {
    action = `${ev.payload?.action || 'Updated'} pull request`;
  } else if (ev.type === 'WatchEvent') {
    action = 'Starred repository';
  }
  return { id: ev.id, type: ev.type, action, repo, createdAt };
}

function fallbackPayload(username) {
  return {
    source: 'fallback',
    fetchedAt: new Date().toISOString(),
    profile: {
      login: username,
      name: portfolio.profile.name,
      url: `https://github.com/${username}`,
      publicRepos: 37,
      followers: 0,
      following: 1,
      totalStars: 1,
    },
    contributions: {
      totalLastYear: 268,
      activeDays: 54,
      currentStreak: 0,
      longestStreak: 7,
      days: [],
    },
    languages: [
      { name: 'JavaScript', count: 16, percent: 55 },
      { name: 'Python', count: 5, percent: 17 },
      { name: 'TypeScript', count: 4, percent: 14 },
      { name: 'Java', count: 4, percent: 14 },
    ],
    featuredRepos: [
      {
        name: 'CiviGo',
        url: 'https://github.com/suyogshelke/CiviGo',
        homepage: 'https://civigo.web.app',
        language: 'JavaScript',
        stars: 0,
        forks: 0,
        pushedAt: '2026-10-28T13:14:15Z',
      },
      {
        name: 'Gamer-IN',
        url: 'https://github.com/suyogshelke/Gamer-IN',
        homepage: null,
        language: 'JavaScript',
        stars: 0,
        forks: 0,
        pushedAt: '2026-09-23T14:12:18Z',
      },
    ],
    recentRepos: [
      {
        name: 'ProofLoom',
        url: 'https://github.com/suyogshelke/ProofLoom',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        pushedAt: '2026-11-06T15:14:20Z',
      },
      {
        name: 'my-portfolio',
        url: 'https://github.com/suyogshelke/my-portfolio',
        language: 'JavaScript',
        stars: 0,
        forks: 0,
        pushedAt: '2026-11-03T15:03:16Z',
      },
      {
        name: 'CiviGo',
        url: 'https://github.com/suyogshelke/CiviGo',
        homepage: 'https://civigo.web.app',
        language: 'JavaScript',
        stars: 0,
        forks: 0,
        pushedAt: '2026-10-28T13:14:15Z',
      },
      {
        name: 'Gamer-IN',
        url: 'https://github.com/suyogshelke/Gamer-IN',
        language: 'JavaScript',
        stars: 0,
        forks: 0,
        pushedAt: '2026-09-23T14:12:18Z',
      },
    ],
    recentEvents: [],
  };
}

async function buildGitHubActivity(username) {
  const [userRes, reposRes, eventsRes, contribRes] = await Promise.allSettled([
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`),
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100`),
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=12`),
    fetchText(`https://github.com/users/${encodeURIComponent(username)}/contributions`),
  ]);

  if (userRes.status !== 'fulfilled' || reposRes.status !== 'fulfilled') {
    throw new Error('Primary GitHub API lookup failed');
  }

  const user = userRes.value;
  const repos = Array.isArray(reposRes.value) ? reposRes.value : [];
  const events = eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value) ? eventsRes.value : [];
  const contributions =
    contribRes.status === 'fulfilled'
      ? parseContributions(contribRes.value)
      : { totalLastYear: null, activeDays: 0, currentStreak: 0, longestStreak: 0, days: [] };

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

  const mapRepo = (r) => ({
    name: r.name,
    description: r.description,
    url: r.html_url,
    homepage: r.homepage || null,
    language: r.language,
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    pushedAt: r.pushed_at,
  });

  const featuredNames = new Set(['civigo', 'gamer-in', 'my-portfolio']);
  const featuredRepos = repos.filter((r) => featuredNames.has(r.name.toLowerCase())).map(mapRepo);

  return {
    source: 'live',
    fetchedAt: new Date().toISOString(),
    profile: {
      login: user.login,
      name: user.name || portfolio.profile.name,
      avatarUrl: user.avatar_url,
      url: user.html_url,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      totalStars,
      updatedAt: user.updated_at,
    },
    contributions,
    languages: summarizeLanguages(repos),
    featuredRepos,
    recentRepos: repos.slice(0, 6).map(mapRepo),
    recentEvents: events.slice(0, 6).map(formatEvent),
  };
}

/**
 * GET /api/github
 * Returns cached live GitHub profile, repo activity, languages, and
 * contribution heatmap for the portfolio owner.
 */
router.get('/', async (_req, res) => {
  const username = process.env.GITHUB_USERNAME || portfolio.profile.handle || 'suyogshelke';
  const now = Date.now();

  if (cache.data && cache.username === username && now - cache.fetchedAt < CACHE_TTL_MS) {
    res.set('Cache-Control', 'public, max-age=300');
    return res.json(cache.data);
  }

  try {
    const payload = await buildGitHubActivity(username);
    cache.username = username;
    cache.data = payload;
    cache.fetchedAt = now;
    res.set('Cache-Control', 'public, max-age=300');
    return res.json(payload);
  } catch (err) {
    console.warn('GitHub activity fetch failed:', err.message);
    if (cache.data && cache.username === username) {
      return res.json({ ...cache.data, source: 'stale-cache' });
    }
    return res.json(fallbackPayload(username));
  }
});

module.exports = router;

