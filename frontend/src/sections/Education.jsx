import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import { useScrollReveal } from '../hooks/useScrollReveal';

/** Education entry with a radial ring that draws to the normalised score. */
function EduCard({ item, index }) {
  const [ref, state] = useScrollReveal({ threshold: 0.3 });
  const active = state === 'shown';

  const pct = Math.round((parseFloat(item.score) / item.scoreMax) * 100);
  const circumference = 2 * Math.PI * 26;
  const offset = active ? circumference * (1 - pct / 100) : circumference;

  return (
    <article
      ref={ref}
      data-reveal={state}
      data-reveal-dir="up"
      style={{ '--reveal-delay': `${index * 90}ms` }}
      className={`edu glass glass--lit ${item.current ? 'edu--current' : ''}`}
    >
      {item.current && <span className="edu__flag mono">Current</span>}

      <div className="edu__ring" aria-hidden="true">
        <svg viewBox="0 0 60 60" className="edu__ring-svg">
          <circle className="edu__ring-track" cx="30" cy="30" r="26" />
          <circle
            className="edu__ring-fill"
            cx="30"
            cy="30"
            r="26"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: offset,
              transitionDelay: `${index * 120 + 200}ms`,
            }}
          />
        </svg>
        <span className="edu__ring-label">
          <span className="edu__score mono">{item.score}</span>
          <span className="edu__score-of mono">/{item.scoreMax}</span>
        </span>
      </div>

      <div className="edu__body">
        <div className="edu__period mono">
          {item.start}
          {item.end !== item.start ? ` — ${item.end}` : ''}
        </div>
        <h3 className="edu__degree">{item.degree}</h3>
        <p className="edu__institute">{item.institute}</p>
        <p className="edu__meta mono">
          {item.place} · {item.scoreLabel}
        </p>
        <p className="edu__note">{item.note}</p>
      </div>
    </article>
  );
}

export default function Education({ education }) {
  return (
    <section className="section education" id="education">
      <div className="shell">
        <SectionHeader
          eyebrow="Education"
          title="The academic trail"
          lead="From a B.C.A. in Applied Data Science to an M.C.A. in progress — building rigorous foundations in algorithms, databases, and full-stack engineering."
          align="center"
        />

        <div className="edu__grid">
          {education.map((item, i) => (
            <EduCard key={item.short} item={item} index={i} />
          ))}
        </div>

        <Reveal dir="up" className="education__foot">
          <p className="education__foot-text mono">
            MIT World Peace University, Pune · M.C.A. 2025 – 2027 · B.C.A. Applied Data Science (8.01/10)
          </p>
        </Reveal>
      </div>
    </section>
  );
}
