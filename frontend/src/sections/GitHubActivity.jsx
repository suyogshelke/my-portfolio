import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useTilt } from '../hooks/useTilt';

const LANG_COLORS = {
  JavaScript: 'var(--amber)',
  TypeScript: 'var(--cyan)',
  Python: 'var(--mint)',
  Java: 'var(--violet)',
  'Jupyter Notebook': '#fb923c',
  HTML: '#fb7185',
  CSS: '#38bdf8',
};

function formatRelativeTime(iso) {
  if (!iso) return 'Recently';
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (Number.isNaN(days) || days < 0) return 'Recently';
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function RepoCard({ repo }) {
  const tilt = useTilt({ max: 6, scale: 1.015 });
  const color = LANG_COLORS[repo.language] || 'var(--mint)';

  return (
    <article className="gh-repo tilt glass glass--lit" {...tilt.bind}>
      <div className="gh-repo__head">
        <a
          className="gh-repo__name"
          href={repo.url}
          target="_blank"
          rel="noreferrer noopener"
        >
          <Icon name="github" size={15} />
          <span>{repo.name}</span>
        </a>
        <span className="gh-repo__time mono">{formatRelativeTime(repo.pushedAt)}</span>
      </div>

      {repo.description && <p className="gh-repo__desc">{repo.description}</p>}

      <div className="gh-repo__foot">
        <span className="gh-repo__lang mono">
          <span className="gh-repo__dot" style={{ background: color }} aria-hidden="true" />
          {repo.language || 'Code'}
        </span>

        <span className="gh-repo__counts mono">
          <span title="Stars">
            <Icon name="star" size={12} /> {repo.stars ?? 0}
          </span>
          <span title="Forks">
            <Icon name="fork" size={12} /> {repo.forks ?? 0}
          </span>
        </span>

        {repo.homepage && (
          <a
            className="gh-repo__live mono"
            href={repo.homepage.startsWith('http') ? repo.homepage : `https://${repo.homepage}`}
            target="_blank"
            rel="noreferrer noopener"
          >
            <Icon name="globe" size={12} />
            Live
          </a>
        )}
      </div>
      <span className="tilt__glare" aria-hidden="true" />
    </article>
  );
}

export default function GitHubActivity({ github, loading }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const profileTilt = useTilt({ max: 5, scale: 1.01 });

  const profile = github?.profile;
  const contributions = github?.contributions;
  const languages = github?.languages || [];
  const recentRepos = github?.recentRepos || [];
  const recentEvents = github?.recentEvents || [];

  // Build week columns for the contribution matrix (7 days per column).
  const weeks = useMemo(() => {
    const days = contributions?.days || [];
    if (!days.length) return [];
    const cols = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [contributions]);

  const statusLabel =
    github?.source === 'live'
      ? 'Live GitHub Feed'
      : github?.source === 'stale-cache'
        ? 'Cached Activity'
        : 'Synced Snapshot';

  return (
    <section className="section github" id="github">
      <div className="shell">
        <SectionHeader
          eyebrow="GitHub Activity"
          title="Live code pulse"
          lead="Real-time telemetry pulled from GitHub — public repositories, contribution cadence, language distribution, and latest commits."
        />

        <Reveal dir="up">
          <div className="gh-dashboard">
            {/* Profile Summary + 3D Telemetry Card */}
            <article className="gh-profile tilt glass glass--lit" {...profileTilt.bind}>
              <div className="gh-profile__top">
                <div className="gh-profile__id">
                  {profile?.avatarUrl ? (
                    <img
                      className="gh-profile__avatar"
                      src={profile.avatarUrl}
                      alt={`${profile.name || 'Suyog Shelke'} GitHub avatar`}
                      loading="lazy"
                    />
                  ) : (
                    <span className="gh-profile__avatar-fallback mono">SS</span>
                  )}
                  <div>
                    <div className="gh-profile__handle-row">
                      <h3 className="gh-profile__name">{profile?.name || 'Suyog Shelke'}</h3>
                      <span className={`gh-badge mono ${github?.source === 'live' ? 'is-live' : ''}`}>
                        <span className="gh-badge__dot" />
                        {loading ? 'Syncing…' : statusLabel}
                      </span>
                    </div>
                    <p className="gh-profile__login mono">@{profile?.login || 'suyogshelke'}</p>
                  </div>
                </div>

                <MagneticButton
                  href={profile?.url || 'https://github.com/suyogshelke'}
                  variant="ghost"
                  className="gh-profile__btn"
                >
                  <Icon name="github" size={16} />
                  Open Profile
                </MagneticButton>
              </div>

              <div className="gh-kpis">
                <div className="gh-kpi">
                  <span className="gh-kpi__val mono">{contributions?.totalLastYear ?? 268}</span>
                  <span className="gh-kpi__lbl">Contributions (1y)</span>
                </div>
                <div className="gh-kpi">
                  <span className="gh-kpi__val mono">{profile?.publicRepos ?? 37}</span>
                  <span className="gh-kpi__lbl">Public Repos</span>
                </div>
                <div className="gh-kpi">
                  <span className="gh-kpi__val mono">{contributions?.activeDays ?? 54}</span>
                  <span className="gh-kpi__lbl">Active Days</span>
                </div>
                <div className="gh-kpi">
                  <span className="gh-kpi__val mono">{contributions?.longestStreak ?? 7}d</span>
                  <span className="gh-kpi__lbl">Best Streak</span>
                </div>
              </div>

              {/* Language breakdown bar + accessible labels */}
              {languages.length > 0 && (
                <div className="gh-langs">
                  <div className="gh-langs__head">
                    <span className="gh-langs__title mono">Language Spectrum</span>
                    <span className="gh-langs__sub mono">Across non-fork repos</span>
                  </div>
                  <div className="gh-langs__bar" aria-hidden="true">
                    {languages.map((lang) => (
                      <span
                        key={lang.name}
                        className="gh-langs__seg"
                        style={{
                          width: `${Math.max(lang.percent, 6)}%`,
                          background: LANG_COLORS[lang.name] || 'var(--mint)',
                        }}
                      />
                    ))}
                  </div>
                  <ul className="gh-langs__list">
                    {languages.map((lang) => (
                      <li key={lang.name} className="gh-langs__item mono">
                        <span
                          className="gh-repo__dot"
                          style={{ background: LANG_COLORS[lang.name] || 'var(--mint)' }}
                          aria-hidden="true"
                        />
                        <span>{lang.name}</span>
                        <span className="gh-langs__pct">{lang.percent}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <span className="tilt__glare" aria-hidden="true" />
            </article>

            {/* Contribution Matrix */}
            <div className="gh-heatmap glass glass--lit">
              <div className="gh-heatmap__head">
                <div>
                  <span className="gh-heatmap__eyebrow mono">Contribution Matrix · Last 26 Weeks</span>
                  <p className="gh-heatmap__status mono">
                    {hoveredDay ? hoveredDay.label : 'Hover or focus any cell to inspect daily activity'}
                  </p>
                </div>

                <div className="gh-heatmap__legend mono" aria-hidden="true">
                  <span>Less</span>
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <span key={lvl} className={`gh-cell gh-cell--l${lvl}`} />
                  ))}
                  <span>More</span>
                </div>
              </div>

              {weeks.length > 0 ? (
                <div className="gh-heatmap__grid" role="list" aria-label="GitHub contribution heatmap">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="gh-heatmap__week">
                      {week.map((day) => (
                        <button
                          key={day.date}
                          type="button"
                          className={`gh-cell gh-cell--l${day.level}`}
                          aria-label={day.label}
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onMouseLeave={() => setHoveredDay(null)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="gh-heatmap__empty mono">
                  Contribution grid activates automatically when GitHub is reachable.
                </p>
              )}
            </div>
          </div>
        </Reveal>

        {/* Recent Repositories */}
        {recentRepos.length > 0 && (
          <div className="gh-repos-wrap">
            <Reveal dir="up">
              <h3 className="gh-subhead">
                Recently pushed repositories
                <span className="gh-subhead__rule" aria-hidden="true" />
              </h3>
            </Reveal>
            <div className="gh-repos">
              {recentRepos.map((repo) => (
                <RepoCard key={repo.name} repo={repo} />
              ))}
            </div>
          </div>
        )}

        {/* Recent Public Event Feed (shown when GitHub returns recent events) */}
        {recentEvents.length > 0 && (
          <Reveal dir="up" className="gh-events glass">
            <div className="gh-events__head">
              <Icon name="activity" size={16} />
              <span className="mono">Recent GitHub Events</span>
            </div>
            <ul className="gh-events__list">
              {recentEvents.map((ev) => (
                <li key={ev.id} className="gh-events__item">
                  <span className="gh-events__action">{ev.action}</span>
                  <span className="gh-events__repo mono">{ev.repo}</span>
                  <span className="gh-events__time mono">{formatRelativeTime(ev.createdAt)}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
