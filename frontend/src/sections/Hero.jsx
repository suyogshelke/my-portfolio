import { useCallback, useRef } from 'react';
import Hero3DShowcase from '../components/Hero3DShowcase';
import Icon from '../components/Icon';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';
import { useTypewriter } from '../hooks/useTypewriter';
import { useCountUp } from '../hooks/useCountUp';
import { useScrollReveal } from '../hooks/useScrollReveal';

/** One stat in the hero rail — counts up when the rail scrolls into view. */
function Stat({ stat, active, index }) {
  const value = useCountUp(stat.value, {
    decimals: stat.decimals,
    active,
    duration: 1500 + index * 180,
  });

  return (
    <div className="stat" style={{ '--delay': `${index * 90}ms` }}>
      <div className="stat__value mono">
        {value}
        <span className="stat__suffix">{stat.suffix}</span>
      </div>
      <div className="stat__label">{stat.label}</div>
      <div className="stat__note">{stat.note}</div>
    </div>
  );
}

export default function Hero({ profile, stats, apiStatus, github, motionPaused }) {
  const { text, done } = useTypewriter(profile.roles);
  const [statsRef, statsState] = useScrollReveal({ threshold: 0.2 });
  const nameRef = useRef(null);

  const resumeUrl = `/${profile.resumeFile}`;

  const onNameMove = useCallback((e) => {
    const el = nameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--lx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty('--ly', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  }, []);

  const resetName = useCallback(() => {
    const el = nameRef.current;
    if (!el) return;
    el.style.setProperty('--lx', '50%');
    el.style.setProperty('--ly', '50%');
  }, []);

  const contributions = github?.contributions?.totalLastYear;
  const publicRepos = github?.profile?.publicRepos;

  return (
    <section className="hero" id="top">
      <div className="hero__inner shell">
        <div className="hero__layout">
          <div className="hero__copy">
            <div className="hero__pills anim-rise" style={{ '--delay': '80ms' }}>
              <div className="hero__status">
                <span className={`hero__pulse ${profile.available ? 'is-live' : ''}`} />
                <span className="hero__status-text mono">{profile.status}</span>
              </div>

              <a href="#github" className="hero__gh-pill mono" title="Jump to GitHub activity status">
                <Icon name="github" size={13} />
                <span>
                  {contributions != null
                    ? `${contributions} contribs · ${publicRepos ?? 37} repos`
                    : `@${profile.handle}`}
                </span>
              </a>
            </div>

            <h1
              className="hero__name"
              ref={nameRef}
              onPointerMove={onNameMove}
              onPointerLeave={resetName}
              data-cursor="hover"
            >
              <span className="hero__name-line anim-rise" style={{ '--delay': '160ms' }}>
                Suyog
              </span>
              <span className="hero__name-line anim-rise" style={{ '--delay': '260ms' }}>
                Shelke
              </span>
            </h1>

            <div className="hero__typed anim-rise" style={{ '--delay': '380ms' }}>
              <span className="hero__typed-prefix">I build</span>
              <span className="hero__typed-text">
                {text}
                <span className={`hero__caret ${done ? 'is-still' : ''}`} aria-hidden="true" />
              </span>
            </div>

            <p className="hero__summary anim-rise" style={{ '--delay': '460ms' }}>
              {profile.summary}
            </p>

            <div className="hero__meta anim-rise" style={{ '--delay': '540ms' }}>
              <span className="hero__meta-item">
                <Icon name="pin" size={14} />
                {profile.location}
              </span>
              <span className="hero__meta-sep" aria-hidden="true" />
              <a className="hero__meta-item hero__meta-item--link" href={`mailto:${profile.email}`}>
                <Icon name="mail" size={14} />
                {profile.email}
              </a>
            </div>

            <div className="hero__actions anim-rise" style={{ '--delay': '620ms' }}>
              <MagneticButton href="#projects" variant="primary">
                See my work
                <Icon name="arrow" size={16} />
              </MagneticButton>

              <MagneticButton href="#contact" variant="ghost">
                Get in touch
              </MagneticButton>

              <a className="hero__resume" href={resumeUrl} download={profile.resumeFile}>
                <Icon name="download" size={15} />
                Resume
              </a>

              <div className="hero__socials">
                {profile.socials.map((social, i) => (
                  <a
                    key={social.label}
                    className="hero__social"
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    title={`${social.label} — ${social.handle}`}
                    style={{ '--delay': `${700 + i * 70}ms` }}
                  >
                    <Icon name={social.icon} size={17} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <Hero3DShowcase profile={profile} github={github} motionPaused={motionPaused} />
        </div>

        <div
          className="hero__stats glass glass--lit"
          ref={statsRef}
          data-reveal={statsState}
          data-reveal-dir="up"
        >
          {stats.map((stat, i) => (
            <Stat key={stat.label} stat={stat} index={i} active={statsState === 'shown'} />
          ))}
        </div>
      </div>

      <Reveal className="hero__scroll" dir="up" delay={900}>
        <span className="hero__scroll-track" aria-hidden="true">
          <span className="hero__scroll-dot" />
        </span>
        <span className="hero__scroll-label mono">Scroll</span>
      </Reveal>

      {apiStatus === 'offline' && (
        <p className="hero__offline mono" role="status">
          API offline — showing bundled content
        </p>
      )}
    </section>
  );
}
