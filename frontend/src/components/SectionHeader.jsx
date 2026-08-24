import Reveal from './Reveal';

/**
 * Consistent section heading: mono eyebrow, display title, optional
 * supporting line, and a count badge for sections where the number is
 * informative (projects, certifications).
 */
export default function SectionHeader({ eyebrow, title, lead, count, align = 'left' }) {
  return (
    <header className={`section-head section-head--${align}`}>
      <Reveal dir="left">
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>

      <Reveal dir="up" delay={80}>
        <h2 className="section-head__title">
          {title}
          {count != null && <span className="section-head__count mono">{String(count).padStart(2, '0')}</span>}
        </h2>
      </Reveal>

      {lead && (
        <Reveal dir="up" delay={150}>
          <p className="section-head__lead lead">{lead}</p>
        </Reveal>
      )}
    </header>
  );
}
