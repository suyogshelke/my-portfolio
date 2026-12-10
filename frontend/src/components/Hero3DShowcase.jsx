import { useCallback, useRef } from 'react';
import Icon from './Icon';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Interactive 3D perspective stage for the Hero section.
 *
 * Combines Uiverse-inspired translucent holo-glass layers, 3D orbital rings,
 * a rotating 3D polyhedron emblem, and pointer-driven Z-depth parallax.
 */
export default function Hero3DShowcase({ profile, github, motionPaused }) {
  const stageRef = useRef(null);
  const rafRef = useRef(0);
  const reduced = useReducedMotion();

  const onPointerMove = useCallback(
    (e) => {
      if (reduced || motionPaused) return;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--stage-ry', `${(px * 18).toFixed(2)}deg`);
        el.style.setProperty('--stage-rx', `${(-py * 16).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`);
      });
    },
    [reduced, motionPaused]
  );

  const resetTilt = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--stage-rx', '0deg');
    el.style.setProperty('--stage-ry', '0deg');
    el.style.setProperty('--gx', '50%');
    el.style.setProperty('--gy', '50%');
  }, []);

  const publicRepos = github?.profile?.publicRepos ?? 37;
  const contributions = github?.contributions?.totalLastYear ?? 268;
  const ghSource = github?.source === 'live' ? 'Live GitHub' : 'GitHub Sync';

  return (
    <div
      className="hero-3d anim-rise"
      style={{ '--delay': '320ms' }}
      ref={stageRef}
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className="hero-3d__scene">
        {/* Back depth: rotating 3D translucent orbital rings */}
        <div className="hero-3d__orbits" aria-hidden="true">
          <span className="hero-3d__ring hero-3d__ring--1" />
          <span className="hero-3d__ring hero-3d__ring--2" />
          <span className="hero-3d__ring hero-3d__ring--3" />
          <span className="hero-3d__aura" />
        </div>

        {/* Mid depth: centerpiece translucent 3D holo-glass telemetry card */}
        <div className="hero-3d__card glass glass--lit">
          <div className="hero-3d__card-sheen" aria-hidden="true" />

          <div className="hero-3d__card-top">
            <div className="hero-3d__prism" aria-hidden="true">
              <div className="hero-3d__prism-cube">
                <span className="hero-3d__face hero-3d__face--f" />
                <span className="hero-3d__face hero-3d__face--b" />
                <span className="hero-3d__face hero-3d__face--r" />
                <span className="hero-3d__face hero-3d__face--l" />
                <span className="hero-3d__face hero-3d__face--t" />
                <span className="hero-3d__face hero-3d__face--d" />
              </div>
            </div>

            <div className="hero-3d__identity">
              <span className="hero-3d__eyebrow mono">Full-Stack Architecture</span>
              <strong className="hero-3d__title">{profile.name}</strong>
              <span className="hero-3d__sub mono">{profile.tagline}</span>
            </div>

            <span className="hero-3d__live mono">
              <span className="hero-3d__live-dot" />
              {ghSource}
            </span>
          </div>

          <div className="hero-3d__metrics">
            <div className="hero-3d__metric">
              <span className="hero-3d__metric-val mono">{contributions}</span>
              <span className="hero-3d__metric-lbl">1y Contributions</span>
            </div>
            <div className="hero-3d__metric">
              <span className="hero-3d__metric-val mono">{publicRepos}</span>
              <span className="hero-3d__metric-lbl">Public Repos</span>
            </div>
            <div className="hero-3d__metric">
              <span className="hero-3d__metric-val mono">2027</span>
              <span className="hero-3d__metric-lbl">MCA Grad</span>
            </div>
          </div>

          <div className="hero-3d__builds">
            <a
              className="hero-3d__build"
              href="https://civigo.web.app"
              target="_blank"
              rel="noreferrer noopener"
            >
              <span className="hero-3d__build-badge hero-3d__build-badge--mint">Live</span>
              <span className="hero-3d__build-name">CiviGo</span>
              <span className="hero-3d__build-meta mono">civigo.web.app</span>
              <Icon name="external" size={13} />
            </a>
            <a
              className="hero-3d__build"
              href="https://github.com/suyogshelke/Gamer-IN"
              target="_blank"
              rel="noreferrer noopener"
            >
              <span className="hero-3d__build-badge hero-3d__build-badge--violet">MERN</span>
              <span className="hero-3d__build-name">Gamer-IN</span>
              <span className="hero-3d__build-meta mono">Social Platform</span>
              <Icon name="external" size={13} />
            </a>
          </div>
        </div>

        {/* Fore depth: floating translucent 3D uiverse badges */}
        <div className="hero-3d__float hero-3d__float--tl glass" aria-hidden="true">
          <Icon name="code" size={14} />
          <span className="mono">React · Django · Node</span>
        </div>

        <div className="hero-3d__float hero-3d__float--br glass" aria-hidden="true">
          <Icon name="github" size={14} />
          <span className="mono">@{profile.handle}</span>
        </div>

        <div className="hero-3d__float hero-3d__float--tr glass" aria-hidden="true">
          <Icon name="spark" size={13} />
          <span className="mono">IBM CyberSec</span>
        </div>
      </div>
    </div>
  );
}

